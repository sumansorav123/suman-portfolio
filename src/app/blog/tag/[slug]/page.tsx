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
  const tag = posts.flatMap((post) => post.tags).find((item) => slugify(item) === slug);
  return tag
    ? { title: `Articles tagged ${tag}`, description: `Engineering journal articles tagged ${tag}.`, alternates: { canonical: `/blog/tag/${slug}` } }
    : { title: "Tag not found", robots: { index: false, follow: false } };
}

export default async function BlogTagPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const posts = await getPublishedPosts();
  const filtered = posts.filter((post) => post.tags.some((tag) => slugify(tag) === slug));
  if (!filtered.length) notFound();
  const tag = filtered[0].tags.find((item) => slugify(item) === slug) ?? slug;
  return <div className="container page-shell"><header className="page-heading"><span className="section-kicker">Tag</span><h1>{tag}</h1><p>Published articles exploring {tag}.</p></header><BlogBrowser posts={filtered} /></div>;
}
