import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { db, isDatabaseConfigured } from "@/lib/db";

function isAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!secret || !supplied) return false;
  const expectedBuffer = Buffer.from(secret);
  const suppliedBuffer = Buffer.from(supplied);
  return expectedBuffer.length === suppliedBuffer.length && timingSafeEqual(expectedBuffer, suppliedBuffer);
}

async function publishDueArticles(request: Request) {
  if (!isAuthorized(request)) return Response.json({ error: "Unauthorized." }, { status: 401 });
  if (!isDatabaseConfigured()) return Response.json({ error: "Database is not configured." }, { status: 503 });
  const now = new Date();
  const due = await db.post.findMany({
    where: {
      status: { in: ["SCHEDULED", "PUBLISHED"] },
      scheduledAt: { lte: now },
      scheduledContent: { not: Prisma.DbNull },
    },
    select: {
      id: true,
      slug: true,
      status: true,
      title: true,
      excerpt: true,
      publishedAt: true,
      scheduledAt: true,
      updatedAt: true,
      scheduledContent: true,
      coverImage: true,
      coverImageAlt: true,
      featured: true,
      commentsEnabled: true,
      readingTime: true,
      wordCount: true,
      seoTitle: true,
      seoDescription: true,
      canonicalUrl: true,
      ogImage: true,
      category: { select: { name: true } },
      tags: { include: { tag: { select: { name: true } } } },
      publishedRevision: { select: { slug: true } },
    },
    take: 100,
  });
  let published = 0;
  for (const post of due) {
    const updated = await db.$transaction(async (tx) => {
      const result = await tx.post.updateMany({
        where: { id: post.id, status: post.status, updatedAt: post.updatedAt, scheduledAt: { equals: post.scheduledAt, lte: now } },
        data: {
          status: "PUBLISHED",
          publishedContent: post.scheduledContent as Prisma.InputJsonValue,
          publishedAt: post.publishedAt ?? now,
          scheduledAt: null,
          scheduledContent: Prisma.DbNull,
        },
      });
      if (!result.count) return false;
      const revision = await tx.postRevision.create({
        data: {
          postId: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.scheduledContent as Prisma.InputJsonValue,
          coverImage: post.coverImage,
          coverImageAlt: post.coverImageAlt,
          categoryName: post.category?.name ?? "",
          tags: post.tags.map(({ tag }) => tag.name),
          featured: post.featured,
          commentsEnabled: post.commentsEnabled,
          readingTime: post.readingTime,
          wordCount: post.wordCount,
          seoTitle: post.seoTitle,
          seoDescription: post.seoDescription,
          canonicalUrl: post.canonicalUrl,
          ogImage: post.ogImage,
        },
      });
      await tx.post.update({ where: { id: post.id }, data: { publishedRevisionId: revision.id } });
      if (post.publishedRevision && post.publishedRevision.slug !== post.slug) {
        await tx.slugRedirect.upsert({
          where: { oldSlug: post.publishedRevision.slug },
          create: { oldSlug: post.publishedRevision.slug, newSlug: post.slug },
          update: { newSlug: post.slug },
        });
      }
      return true;
    });
    if (updated) {
      published += 1;
      revalidatePath("/");
      revalidatePath("/blog");
      revalidatePath(`/blog/${post.slug}`);
      revalidatePath("/sitemap.xml");
      revalidatePath("/rss.xml");
    }
  }
  return Response.json({ published });
}

export async function GET(request: Request) {
  return publishDueArticles(request);
}

export async function POST(request: Request) {
  return publishDueArticles(request);
}
