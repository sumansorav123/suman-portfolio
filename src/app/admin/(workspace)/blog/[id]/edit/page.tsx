import { requireAdmin } from "@/lib/admin-auth";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { AdminArticleEditor } from "@/components/admin-article-editor";
import type { JSONContent } from "@tiptap/core";

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [post, categories, tags] = await Promise.all([
    db.post.findUnique({ where: { id }, include: { tags: { include: { tag: { select: { name: true } } } } } }),
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.tag.findMany({ orderBy: { name: "asc" }, select: { name: true } }),
  ]);
  if (!post || post.status === "TRASHED") notFound();
  return (
    <AdminArticleEditor
      article={{
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        structuredContent: post.structuredContent as JSONContent,
        coverImage: post.coverImage,
        coverImageAlt: post.coverImageAlt,
        categoryId: post.categoryId,
        tags: post.tags.map(({ tag }) => tag.name),
        featured: post.featured,
        commentsEnabled: post.commentsEnabled,
        seoTitle: post.seoTitle,
        seoDescription: post.seoDescription,
        canonicalUrl: post.canonicalUrl,
        ogImage: post.ogImage,
        updatedAt: post.updatedAt.toISOString(),
        status: post.status,
      }}
      categories={categories}
      existingTags={tags.map((tag) => tag.name)}
    />
  );
}
