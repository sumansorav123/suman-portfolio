import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";

const imageFormats = new Set(["avif", "jpg", "jpeg", "png", "webp"]);
const registerSchema = z.object({
  publicId: z.string().min(1).max(255),
  secureUrl: z.string().url().max(2048),
  format: z.string().max(10),
  width: z.number().int().positive().max(12000),
  height: z.number().int().positive().max(12000),
  bytes: z.number().int().positive().max(8 * 1024 * 1024),
  version: z.number().int().positive(),
  signature: z.string().regex(/^[a-f0-9]{40}$/i),
  altText: z.string().trim().max(250).default(""),
  caption: z.string().trim().max(300).default(""),
});

export async function GET(request: Request) {
  await requireAdmin();
  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.trim().slice(0, 100);
  const media = await db.media.findMany({
    where: query ? { OR: [{ publicId: { contains: query, mode: "insensitive" } }, { altText: { contains: query, mode: "insensitive" } }] } : {},
    include: { _count: { select: { posts: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return Response.json(media, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  const parsed = registerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid image metadata." }, { status: 400 });
  const value = parsed.data;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiSecret) return Response.json({ error: "Cloudinary storage is not configured." }, { status: 503 });
  const imageUrl = new URL(value.secureUrl);
  if (imageUrl.protocol !== "https:" || imageUrl.hostname !== "res.cloudinary.com" || !imageUrl.pathname.startsWith(`/${cloudName}/image/upload/`)) {
    return Response.json({ error: "The uploaded image URL is not from the configured Cloudinary account." }, { status: 400 });
  }
  if (!value.publicId.startsWith("portfolio-blog/") || !imageFormats.has(value.format.toLowerCase())) {
    return Response.json({ error: "Unsupported uploaded image." }, { status: 400 });
  }
  const expected = createHash("sha1").update(`public_id=${value.publicId}&version=${value.version}${apiSecret}`).digest("hex");
  const supplied = Buffer.from(value.signature, "hex");
  const expectedBytes = Buffer.from(expected, "hex");
  if (supplied.length !== expectedBytes.length || !timingSafeEqual(supplied, expectedBytes)) {
    return Response.json({ error: "Cloudinary upload signature verification failed." }, { status: 400 });
  }

  const media = await db.media.upsert({
    where: { publicId: value.publicId },
    create: {
      publicId: value.publicId,
      url: value.secureUrl,
      secureUrl: value.secureUrl,
      format: value.format,
      width: value.width,
      height: value.height,
      bytes: value.bytes,
      altText: value.altText,
      caption: value.caption,
    },
    update: { altText: value.altText, caption: value.caption },
  });
  await db.auditLog.create({ data: { actorId: admin.id, action: "media.upload", entity: "media", entityId: media.id } });
  return Response.json(media, { status: 201, headers: { "Cache-Control": "private, no-store" } });
}

export async function PATCH(request: Request) {
  const admin = await requireAdmin();
  const parsed = z.object({ id: z.string().cuid(), altText: z.string().trim().max(250), caption: z.string().trim().max(300) })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid media details." }, { status: 400 });
  const media = await db.media.update({
    where: { id: parsed.data.id },
    data: { altText: parsed.data.altText, caption: parsed.data.caption },
  });
  await db.auditLog.create({ data: { actorId: admin.id, action: "media.update", entity: "media", entityId: media.id } });
  return Response.json(media);
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin();
  const parsed = z.object({ id: z.string().cuid() }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid media record." }, { status: 400 });
  const media = await db.media.findUnique({ where: { id: parsed.data.id }, include: { _count: { select: { posts: true } } } });
  if (!media) return Response.json({ error: "Image not found." }, { status: 404 });
  if (media._count.posts > 0) return Response.json({ error: "This image is still used by one or more articles." }, { status: 409 });

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return Response.json({ error: "Cloudinary storage is not configured." }, { status: 503 });
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHash("sha1").update(`public_id=${media.publicId}&timestamp=${timestamp}${apiSecret}`).digest("hex");
  const body = new FormData();
  body.set("public_id", media.publicId);
  body.set("timestamp", String(timestamp));
  body.set("api_key", apiKey);
  body.set("signature", signature);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, { method: "POST", body, cache: "no-store" });
  if (!response.ok) return Response.json({ error: "Cloudinary could not remove this image." }, { status: 502 });
  await db.media.delete({ where: { id: media.id } });
  await db.auditLog.create({ data: { actorId: admin.id, action: "media.delete", entity: "media", entityId: media.id } });
  return Response.json({ ok: true });
}
