"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { articleInputSchema } from "@/lib/cms-validation";
import { Prisma } from "@prisma/client";
import { Resend } from "resend";
import { site } from "@/config/site";
import { getBlogSettings } from "@/lib/blog-settings";

class SaveConflictError extends Error {}

function countWords(value: unknown) {
  let text = "";
  const visit = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    const item = node as { text?: unknown; content?: unknown };
    if (typeof item.text === "string") text += `${item.text} `;
    if (Array.isArray(item.content)) item.content.forEach(visit);
  };
  visit(value);
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function imageUrls(value: unknown, urls = new Set<string>()) {
  if (!value || typeof value !== "object") return urls;
  const item = value as { type?: unknown; attrs?: Record<string, unknown>; content?: unknown };
  if (item.type === "image" && typeof item.attrs?.src === "string" && item.attrs.src.startsWith("https://res.cloudinary.com/")) {
    urls.add(item.attrs.src);
  }
  if (Array.isArray(item.content)) item.content.forEach((child) => imageUrls(child, urls));
  return urls;
}

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 150);
}

function revalidateBlog(slug?: string) {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  revalidatePath("/rss.xml");
  if (slug) revalidatePath(`/blog/${slug}`);
}

async function writeAudit(actorId: string, action: string, entityId: string, details?: Prisma.InputJsonValue) {
  await db.auditLog.create({
    data: { actorId, action, entity: "post", entityId, details },
  });
}

export async function saveArticle(input: unknown) {
  const admin = await requireAdmin();
  const parsed = articleInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the article fields." };
  }
  const value = parsed.data;
  const title = value.title.trim();
  const wordCount = countWords(value.content);
  const readingTime = Math.max(1, Math.ceil(wordCount / 220));
  const tagNames = [...new Set(value.tags.map((tag) => tag.trim()).filter(Boolean))];
  const tags = await Promise.all(tagNames.map(async (name) => {
    const slug = slugify(name);
    if (!slug) throw new Error("Tag names must include letters or numbers.");
    return db.tag.upsert({ where: { slug }, create: { name, slug }, update: { name } });
  }));
  const category = value.categoryId
    ? await db.category.findUnique({ where: { id: value.categoryId }, select: { name: true } })
    : null;
  const mediaUrls = new Set(imageUrls(value.content));
  if (value.coverImage?.startsWith("https://res.cloudinary.com/")) mediaUrls.add(value.coverImage);
  const content = value.content as Prisma.InputJsonValue;
  const now = new Date();

  try {
    const saved = await db.$transaction(async (tx) => {
      if (!value.id) {
        const created = await tx.post.create({
          data: {
            title,
            slug: value.slug || slugify(title) || `untitled-${Date.now()}`,
            excerpt: value.excerpt,
            structuredContent: content,
            coverImage: value.coverImage ?? null,
            coverImageAlt: value.coverImageAlt,
            authorId: admin.id,
            categoryId: value.categoryId ?? null,
            featured: value.featured,
            commentsEnabled: value.commentsEnabled,
            seoTitle: value.seoTitle ?? null,
            seoDescription: value.seoDescription ?? null,
            canonicalUrl: value.canonicalUrl ?? null,
            ogImage: value.ogImage ?? null,
            wordCount,
            readingTime,
            tags: { create: tags.map((tag) => ({ tag: { connect: { id: tag.id } } })) },
          },
          select: { id: true, slug: true, updatedAt: true },
        });
        await tx.postRevision.create({
          data: {
            postId: created.id,
            title,
            slug: value.slug,
            excerpt: value.excerpt,
            content,
            coverImage: value.coverImage ?? null,
            coverImageAlt: value.coverImageAlt,
            categoryName: category?.name ?? "",
            tags: tagNames,
            featured: value.featured,
            commentsEnabled: value.commentsEnabled,
            readingTime,
            wordCount,
            seoTitle: value.seoTitle ?? null,
            seoDescription: value.seoDescription ?? null,
            canonicalUrl: value.canonicalUrl ?? null,
            ogImage: value.ogImage ?? null,
          },
        });
        if (mediaUrls.size) {
          const media = await tx.media.findMany({ where: { secureUrl: { in: [...mediaUrls] } }, select: { id: true, secureUrl: true } });
          if (media.length !== mediaUrls.size) throw new Error("Choose images from the media library before saving this article.");
          await tx.postMedia.createMany({
            data: media.map((item) => ({ postId: created.id, mediaId: item.id, role: item.secureUrl === value.coverImage ? "cover" : "inline" })),
          });
        }
        await tx.auditLog.create({
          data: { actorId: admin.id, action: "post.create", entity: "post", entityId: created.id },
        });
        return created;
      }

      if (!value.expectedUpdatedAt) throw new SaveConflictError("Refresh this article before saving again.");
      const previous = await tx.post.findUnique({
        where: { id: value.id },
        include: { category: { select: { name: true } }, tags: { include: { tag: { select: { name: true } } } } },
      });
      if (!previous || previous.status === "TRASHED") throw new Error("This article is no longer available.");
      const result = await tx.post.updateMany({
        where: {
          id: value.id,
          updatedAt: new Date(value.expectedUpdatedAt),
          status: { not: "TRASHED" },
        },
        data: {
          title,
          slug: value.slug,
          excerpt: value.excerpt,
          structuredContent: content,
          coverImage: value.coverImage ?? null,
          coverImageAlt: value.coverImageAlt,
          categoryId: value.categoryId ?? null,
          featured: value.featured,
          commentsEnabled: value.commentsEnabled,
          seoTitle: value.seoTitle ?? null,
          seoDescription: value.seoDescription ?? null,
          canonicalUrl: value.canonicalUrl ?? null,
          ogImage: value.ogImage ?? null,
          wordCount,
          readingTime,
        },
      });
      if (result.count !== 1) throw new SaveConflictError("A newer edit exists. Refresh before continuing.");

      await tx.postTag.deleteMany({ where: { postId: value.id } });
      if (tags.length) {
        await tx.postTag.createMany({ data: tags.map((tag) => ({ postId: value.id!, tagId: tag.id })) });
      }
      await tx.postMedia.deleteMany({ where: { postId: value.id } });
      if (mediaUrls.size) {
        const media = await tx.media.findMany({ where: { secureUrl: { in: [...mediaUrls] } }, select: { id: true, secureUrl: true } });
        if (media.length !== mediaUrls.size) throw new Error("Choose images from the media library before saving this article.");
        await tx.postMedia.createMany({
          data: media.map((item) => ({ postId: value.id!, mediaId: item.id, role: item.secureUrl === value.coverImage ? "cover" : "inline" })),
        });
      }
      const changed =
        previous.title !== title ||
        previous.excerpt !== value.excerpt ||
        JSON.stringify(previous.structuredContent) !== JSON.stringify(value.content);
      if (changed) {
        const lastRevision = await tx.postRevision.findFirst({
          where: { postId: value.id },
          orderBy: { createdAt: "desc" },
          select: { createdAt: true },
        });
        if (!lastRevision || now.getTime() - lastRevision.createdAt.getTime() >= 5 * 60 * 1000) {
          await tx.postRevision.create({
            data: {
              postId: value.id,
              title: previous.title,
              slug: previous.slug,
              excerpt: previous.excerpt,
              content: previous.structuredContent as Prisma.InputJsonValue,
              coverImage: previous.coverImage,
              coverImageAlt: previous.coverImageAlt,
              categoryName: previous.category?.name ?? "",
              tags: previous.tags.map(({ tag }) => tag.name),
              featured: previous.featured,
              commentsEnabled: previous.commentsEnabled,
              readingTime: previous.readingTime,
              wordCount: previous.wordCount,
              seoTitle: previous.seoTitle,
              seoDescription: previous.seoDescription,
              canonicalUrl: previous.canonicalUrl,
              ogImage: previous.ogImage,
            },
          });
        }
      }
      await tx.auditLog.create({
        data: { actorId: admin.id, action: "post.save", entity: "post", entityId: value.id },
      });
      return tx.post.findUniqueOrThrow({
        where: { id: value.id },
        select: { id: true, slug: true, updatedAt: true },
      });
    });

    return { ok: true as const, ...saved, updatedAt: saved.updatedAt.toISOString() };
  } catch (error) {
    if (error instanceof SaveConflictError) return { ok: false as const, error: error.message, conflict: true };
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false as const, error: "That URL slug is already in use." };
    }
    throw error;
  }
}

export async function publishArticle(id: string) {
  const admin = await requireAdmin();
  const post = await db.post.findUnique({
    where: { id },
    include: { category: { select: { name: true } }, tags: { include: { tag: { select: { name: true } } } }, publishedRevision: { select: { slug: true } } },
  });
  if (!post || post.status === "TRASHED") throw new Error("This article cannot be published.");
  if (!post.title.trim() || !post.excerpt.trim()) throw new Error("Add a title and short description before publishing.");
  if (!post.structuredContent || !Array.isArray((post.structuredContent as { content?: unknown }).content)) {
    throw new Error("Add article content before publishing.");
  }

  const publishedAt = new Date();
  await db.$transaction(async (tx) => {
    const revision = await tx.postRevision.create({
      data: {
        postId: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        content: post.structuredContent as Prisma.InputJsonValue,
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
    const updated = await tx.post.updateMany({
      where: { id: post.id, updatedAt: post.updatedAt, status: { not: "TRASHED" } },
      data: {
        status: "PUBLISHED",
        publishedContent: post.structuredContent as Prisma.InputJsonValue,
        publishedRevisionId: revision.id,
        publishedAt,
        scheduledAt: null,
        scheduledContent: Prisma.DbNull,
      },
    });
    if (updated.count !== 1) throw new SaveConflictError("This article changed while it was being published. Refresh and try again.");
    if (post.publishedRevision && post.publishedRevision.slug !== post.slug) {
      await tx.slugRedirect.upsert({
        where: { oldSlug: post.publishedRevision.slug },
        create: { oldSlug: post.publishedRevision.slug, newSlug: post.slug },
        update: { newSlug: post.slug },
      });
    }
  });
  await writeAudit(admin.id, "post.publish", post.id);
  revalidateBlog(post.slug);
  return { ok: true as const };
}

export async function scheduleArticle(id: string, scheduledAtValue: string) {
  const admin = await requireAdmin();
  const scheduledAt = new Date(scheduledAtValue);
  if (!Number.isFinite(scheduledAt.getTime()) || scheduledAt <= new Date()) {
    return { ok: false as const, error: "Choose a future publication time." };
  }
  const post = await db.post.findUnique({ where: { id } });
  if (!post || post.status === "TRASHED") throw new Error("This article cannot be scheduled.");
  const remainsPublished = post.status === "PUBLISHED" && post.publishedContent !== null;
  await db.post.update({
    where: { id },
    data: {
      status: remainsPublished ? "PUBLISHED" : "SCHEDULED",
      scheduledAt,
      scheduledContent: post.structuredContent as Prisma.InputJsonValue,
    },
  });
  await writeAudit(admin.id, "post.schedule", id, { scheduledAt: scheduledAt.toISOString() });
  revalidateBlog(post.slug);
  return { ok: true as const };
}

export async function changeArticleStatus(id: string, action: "archive" | "trash" | "restore" | "unpublish") {
  const admin = await requireAdmin();
  const post = await db.post.findUnique({ where: { id }, select: { id: true, slug: true, status: true } });
  if (!post) throw new Error("Article not found.");
  const data = action === "archive"
    ? { status: "ARCHIVED" as const, scheduledAt: null, scheduledContent: Prisma.DbNull }
    : action === "trash"
      ? { status: "TRASHED" as const, deletedAt: new Date(), scheduledAt: null, scheduledContent: Prisma.DbNull }
      : action === "restore"
        ? { status: "DRAFT" as const, deletedAt: null, scheduledAt: null, scheduledContent: Prisma.DbNull }
        : { status: "DRAFT" as const, publishedContent: Prisma.DbNull, publishedAt: null };
  await db.post.update({ where: { id }, data });
  await writeAudit(admin.id, `post.${action}`, id);
  revalidateBlog(post.slug);
  return { ok: true as const };
}

export async function permanentlyDeleteArticle(id: string, confirmation: string) {
  const admin = await requireAdmin();
  const post = await db.post.findUnique({ where: { id }, select: { id: true, title: true, status: true } });
  if (!post || post.status !== "TRASHED") throw new Error("Only trashed articles can be permanently deleted.");
  if (confirmation !== post.title) return { ok: false as const, error: "The confirmation text did not match." };
  await db.post.delete({ where: { id } });
  await writeAudit(admin.id, "post.delete", id);
  revalidateBlog();
  return { ok: true as const };
}

export async function restoreArticleRevision(postId: string, revisionId: string, expectedUpdatedAt: string) {
  const admin = await requireAdmin();
  const [post, revision] = await Promise.all([
    db.post.findUnique({
      where: { id: postId },
      include: { category: { select: { name: true } }, tags: { include: { tag: { select: { name: true } } } } },
    }),
    db.postRevision.findUnique({ where: { id: revisionId } }),
  ]);
  if (!post || post.status === "TRASHED" || !revision || revision.postId !== postId) {
    throw new Error("This revision is unavailable.");
  }
  if (post.updatedAt.toISOString() !== expectedUpdatedAt) {
    return { ok: false as const, error: "This article changed. Refresh the revision history before restoring.", conflict: true };
  }
  const content = revision.content as Prisma.InputJsonValue;
  const coverImage = revision.coverImage;
  const mediaUrls = new Set(imageUrls(content));
  if (coverImage?.startsWith("https://res.cloudinary.com/")) mediaUrls.add(coverImage);
  const category = revision.categoryName
    ? await db.category.findUnique({ where: { name: revision.categoryName }, select: { id: true } })
    : null;
  const tags = await Promise.all(revision.tags.map(async (name) => {
    const slug = slugify(name);
    if (!slug) throw new Error("This revision contains an invalid tag.");
    return db.tag.upsert({ where: { slug }, create: { name, slug }, update: { name } });
  }));
  await db.$transaction(async (tx) => {
    const current = await tx.post.findUnique({
      where: { id: postId },
      include: { category: { select: { name: true } }, tags: { include: { tag: { select: { name: true } } } } },
    });
    if (!current || current.updatedAt.toISOString() !== expectedUpdatedAt) {
      throw new SaveConflictError("This article changed. Refresh the revision history before restoring.");
    }
    await tx.postRevision.create({
      data: {
        postId,
        title: current.title,
        slug: current.slug,
        excerpt: current.excerpt,
        content: current.structuredContent as Prisma.InputJsonValue,
        coverImage: current.coverImage,
        coverImageAlt: current.coverImageAlt,
        categoryName: current.category?.name ?? "",
        tags: current.tags.map(({ tag }) => tag.name),
        featured: current.featured,
        commentsEnabled: current.commentsEnabled,
        readingTime: current.readingTime,
        wordCount: current.wordCount,
        seoTitle: current.seoTitle,
        seoDescription: current.seoDescription,
        canonicalUrl: current.canonicalUrl,
        ogImage: current.ogImage,
      },
    });
    const updated = await tx.post.updateMany({
      where: { id: postId, updatedAt: post.updatedAt, status: { not: "TRASHED" } },
      data: {
        title: revision.title,
        slug: revision.slug || post.slug,
        excerpt: revision.excerpt,
        structuredContent: content,
        coverImage,
        coverImageAlt: revision.coverImageAlt,
        categoryId: category?.id ?? null,
        featured: revision.featured,
        commentsEnabled: revision.commentsEnabled,
        seoTitle: revision.seoTitle,
        seoDescription: revision.seoDescription,
        canonicalUrl: revision.canonicalUrl,
        ogImage: revision.ogImage,
        readingTime: revision.readingTime,
        wordCount: revision.wordCount,
        status: post.status === "SCHEDULED" ? "DRAFT" : post.status,
        scheduledAt: null,
        scheduledContent: Prisma.DbNull,
      },
    });
    if (updated.count !== 1) throw new SaveConflictError("This article changed. Refresh the revision history before restoring.");
    await tx.postTag.deleteMany({ where: { postId } });
    if (tags.length) await tx.postTag.createMany({ data: tags.map((tag) => ({ postId, tagId: tag.id })) });
    await tx.postMedia.deleteMany({ where: { postId } });
    if (mediaUrls.size) {
      const media = await tx.media.findMany({ where: { secureUrl: { in: [...mediaUrls] } }, select: { id: true, secureUrl: true } });
      if (media.length !== mediaUrls.size) throw new Error("This revision references media that is no longer in the library.");
      await tx.postMedia.createMany({
        data: media.map((item) => ({ postId, mediaId: item.id, role: item.secureUrl === coverImage ? "cover" : "inline" })),
      });
    }
    await tx.auditLog.create({
      data: { actorId: admin.id, action: "post.revision.restore", entity: "post", entityId: postId, details: { revisionId } },
    });
  });
  revalidatePath(`/admin/blog/${postId}/edit`);
  revalidatePath(`/admin/blog/${postId}/revisions`);
  return { ok: true as const };
}

export async function sendArticleNewsletter(postId: string, confirmation: string) {
  const admin = await requireAdmin();
  if (confirmation !== "SEND_TO_CONFIRMED_SUBSCRIBERS") throw new Error("Confirm the newsletter send before continuing.");
  if (process.env.NODE_ENV !== "production") throw new Error("Newsletter delivery is disabled outside production.");
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) throw new Error("Resend email delivery is not configured.");
  const post = await db.post.findUnique({
    where: { id: postId },
    include: { publishedRevision: true },
  });
  if (!post || post.status !== "PUBLISHED" || !post.publishedRevision) {
    throw new Error("Only currently published articles can be sent to subscribers.");
  }
  const settings = await getBlogSettings();
  if (!settings.newsletterEnabled) throw new Error("Enable the newsletter in Blog Settings before sending.");
  const subscribers = await db.subscriber.findMany({
    where: { status: "ACTIVE" },
    select: { email: true, unsubscribeToken: true },
    orderBy: { createdAt: "asc" },
  });
  if (!subscribers.length) return { ok: true as const, sent: 0 };

  const revision = post.publishedRevision;
  const articleUrl = `${site.siteUrl}/blog/${revision.slug || post.slug}`;
  const resend = new Resend(apiKey);
  let sent = 0;
  for (let offset = 0; offset < subscribers.length; offset += 100) {
    const batch = subscribers.slice(offset, offset + 100);
    const response = await resend.batch.send(
      batch.map((subscriber) => {
        const unsubscribeUrl = `${site.siteUrl}/blog/unsubscribe?token=${subscriber.unsubscribeToken}`;
        return {
          from,
          to: [subscriber.email],
          subject: revision.title,
          text: `${revision.title}\n\n${revision.excerpt}\n\nRead the article: ${articleUrl}\n\nUnsubscribe: ${unsubscribeUrl}`,
          html: `<h1>${escapeEmailHtml(revision.title)}</h1><p>${escapeEmailHtml(revision.excerpt)}</p><p><a href="${articleUrl}">Read the article</a></p><p><a href="${unsubscribeUrl}">Unsubscribe</a></p>`,
        };
      }),
      { idempotencyKey: `cms-${revision.id}-${Math.floor(offset / 100)}` },
    );
    if (response.error) throw new Error("Newsletter delivery failed. Check the Resend dashboard before retrying.");
    sent += response.data?.length ?? 0;
  }
  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: "newsletter.article.send",
      entity: "post",
      entityId: postId,
      details: { revisionId: revision.id, recipientCount: sent, blogName: settings.blogName },
    },
  });
  return { ok: true as const, sent };
}

function escapeEmailHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] ?? character);
}
