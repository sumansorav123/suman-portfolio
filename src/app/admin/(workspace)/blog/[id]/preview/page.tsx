import { requireAdmin } from "@/lib/admin-auth";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { BlogContent, StructuredBlogContent } from "@/components/mdx-components";

export const metadata: Metadata = {
  title: "Private article preview",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminArticlePreview({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const post = await db.post.findUnique({ where: { id }, include: { category: { select: { name: true } } } });
  if (!post || post.status === "TRASHED") notFound();
  return (
    <div className="container page-shell admin-private-preview">
      <div className="admin-preview-banner"><span>Private preview · {post.status.toLowerCase()}</span><Link className="text-link" href={`/admin/blog/${post.id}/edit`}>Back to editor</Link></div>
      <header className="article-heading"><span className="section-kicker">{post.category?.name ?? "Engineering"}</span><h1>{post.title || "Untitled article"}</h1><p>{post.excerpt}</p><div className="article-meta"><span>Preview only</span><span>{post.readingTime} min read</span></div></header>
      {post.coverImage && <div className="article-cover"><Image src={post.coverImage} alt={post.coverImageAlt || post.title} width={1200} height={675} sizes="(max-width: 760px) 100vw, 1120px" /></div>}
      <article className="prose article-content">{post.structuredContent && Array.isArray((post.structuredContent as { content?: unknown }).content) ? <StructuredBlogContent content={post.structuredContent} /> : <BlogContent source="" />}</article>
    </div>
  );
}
