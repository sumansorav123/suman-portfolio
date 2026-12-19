import { z } from "zod";
import { db, isDatabaseConfigured } from "@/lib/db";
import { consumePublicRateLimit } from "@/lib/public-rate-limit";
import { getBlogSettings } from "@/lib/blog-settings";

const commentSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(254),
  body: z.string().trim().min(5).max(5000),
  website: z.string().max(1000).optional(),
});

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  if (!isDatabaseConfigured()) return Response.json({ comments: [] }, { headers: { "Cache-Control": "no-store" } });
  if (!(await getBlogSettings()).commentsEnabled) return Response.json({ comments: [] }, { headers: { "Cache-Control": "no-store" } });
  const { slug } = await context.params;
  const post = await db.post.findFirst({
    where: {
      status: "PUBLISHED",
      publishedAt: { lte: new Date() },
      OR: [
        { publishedRevision: { is: { slug, commentsEnabled: true } } },
        { publishedRevisionId: null, slug, commentsEnabled: true },
      ],
    },
    select: { id: true },
  });
  if (!post) return Response.json({ comments: [] }, { headers: { "Cache-Control": "no-store" } });
  const comments = await db.comment.findMany({
    where: { postId: post.id, parentId: null, status: "APPROVED" },
    select: {
      id: true, name: true, body: true, createdAt: true,
      replies: { where: { status: "APPROVED" }, select: { id: true, name: true, body: true, createdAt: true }, orderBy: { createdAt: "asc" } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return Response.json({ comments }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  if (!isDatabaseConfigured()) return Response.json({ error: "Comments are not available." }, { status: 503 });
  if (!(await getBlogSettings()).commentsEnabled) return Response.json({ error: "Comments are closed." }, { status: 403 });
  const { slug } = await context.params;
  const parsed = commentSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Enter a valid name, email, and comment." }, { status: 400 });
  const allowed = await consumePublicRateLimit("comment", request, 5, 60 * 60);
  if (!allowed) return Response.json({ error: "Please wait before submitting another comment." }, { status: 429 });
  if (parsed.data.website) return Response.json({ ok: true });

  const post = await db.post.findFirst({
    where: {
      status: "PUBLISHED",
      publishedAt: { lte: new Date() },
      OR: [
        { publishedRevision: { is: { slug, commentsEnabled: true } } },
        { publishedRevisionId: null, slug, commentsEnabled: true },
      ],
    },
    select: { id: true },
  });
  if (!post) return Response.json({ error: "Comments are closed for this article." }, { status: 404 });
  await db.comment.create({
    data: {
      postId: post.id,
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      body: parsed.data.body,
      status: "PENDING",
    },
  });
  return Response.json({ ok: true, message: "Thanks — your comment is awaiting moderation." }, { status: 201 });
}
