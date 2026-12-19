import { createHmac, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { db, isDatabaseConfigured } from "@/lib/db";
import { isAdminSession } from "@/lib/admin-auth";

const visitorCookie = "blog-visitor";
const visitorMaxAge = 60 * 60 * 24 * 180;

export async function POST(_request: Request, context: { params: Promise<{ slug: string }> }) {
  if (!isDatabaseConfigured()) return new Response(null, { status: 204 });
  if (await isAdminSession()) return new Response(null, { status: 204 });
  const { slug } = await context.params;
  const post = await db.post.findFirst({
    where: {
      status: "PUBLISHED",
      publishedAt: { lte: new Date() },
      OR: [
        { publishedRevision: { is: { slug } } },
        { publishedRevisionId: null, slug },
      ],
    },
    select: { id: true },
  });
  if (!post) return new Response(null, { status: 404 });

  const cookieStore = await cookies();
  const secret = process.env.ANALYTICS_SALT || process.env.AUTH_SECRET;
  if (!secret) return new Response(null, { status: 204 });
  let token = cookieStore.get(visitorCookie)?.value;
  const shouldSetCookie = !token || !/^[a-f0-9-]{36}$/i.test(token);
  if (shouldSetCookie) token = randomBytes(18).toString("hex");
  const visitorHash = createHmac("sha256", secret).update(token!).digest("hex");
  const now = new Date();
  const startOfDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const previousVisit = await db.postView.findFirst({
    where: { postId: post.id, visitorHash, viewedAt: { gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) } },
    select: { id: true },
  });
  const requestHeaders = await headers();
  let referrerHost: string | null = null;
  const referrer = requestHeaders.get("referer");
  if (referrer) {
    try { referrerHost = new URL(referrer).hostname.slice(0, 253); } catch { referrerHost = null; }
  }

  await db.$transaction([
    db.postView.create({ data: { postId: post.id, visitorHash, viewedAt: now, referrerHost } }),
    db.dailyPostAnalytics.upsert({
      where: { postId_day: { postId: post.id, day: startOfDay } },
      create: { postId: post.id, day: startOfDay, views: 1, uniques: previousVisit ? 0 : 1 },
      update: { views: { increment: 1 }, uniques: { increment: previousVisit ? 0 : 1 } },
    }),
  ]);
  if (shouldSetCookie) {
    cookieStore.set(visitorCookie, token!, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: visitorMaxAge,
    });
  }
  return Response.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
}
