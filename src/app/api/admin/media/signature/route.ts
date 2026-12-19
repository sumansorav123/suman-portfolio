import { createHash } from "node:crypto";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET() {
  await requireAdmin();
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return Response.json({ error: "Cloudinary media storage is not configured." }, { status: 503 });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const params = `allowed_formats=avif,jpg,jpeg,png,webp&folder=portfolio-blog&max_file_size=8388608&timestamp=${timestamp}`;
  const signature = createHash("sha1").update(`${params}${apiSecret}`).digest("hex");
  return Response.json({ cloudName, apiKey, timestamp, signature, folder: "portfolio-blog" }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
