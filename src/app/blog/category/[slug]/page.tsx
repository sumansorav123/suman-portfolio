import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogBrowser } from "@/components/blog-browser";
import { getPublishedPosts } from "@/lib/blog";

export const dynamic = "force-dynamic";

function slugify(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const posts = await getPublishedPosts();
  const category = posts.find((post) => slugify(post.category) === slug)?.category;
  return category
    ? { title: `${category} articles`, description: `Published articles filed under ${category}.`, alternates: { canonical: `/blog/category/${slug}` } }
    : { title: "Category not found", robots: { index: false, follow: false } };
}

export default async function BlogCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const posts = await getPublishedPosts();
  const filtered = posts.filter((post) => slugify(post.category) === slug);
  if (!filtered.length) notFound();
  return <div className="container page-shell"><header className="page-heading"><span className="section-kicker">Category</span><h1>{filtered[0].category}</h1><p>Articles about {filtered[0].category.toLowerCase()}.</p></header><BlogBrowser posts={filtered} /></div>;
}
