import type { Metadata } from "next";
import { BlogBrowser } from "@/components/blog-browser";
import { BlogNewsletter } from "@/components/blog-newsletter";
import { getPublishedPosts } from "@/lib/blog";
import { getBlogSettings } from "@/lib/blog-settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getBlogSettings();
  return {
    title: settings.defaultSeoTitle || settings.blogName,
    description: settings.description,
    alternates: { canonical: "/blog" },
  };
}

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ subscription?: string }> }) {
  const [posts, settings, params] = await Promise.all([getPublishedPosts(), getBlogSettings(), searchParams]);
  const subscriptionNotice = params.subscription === "confirmed"
    ? "Your newsletter subscription is confirmed."
    : params.subscription === "invalid"
      ? "That confirmation link is invalid or has expired."
      : "";
  return (
    <div className="container page-shell">
      <header className="page-heading"><span className="section-kicker">Notes, ideas, and learnings</span><h1>{settings.blogName}</h1><p>{settings.description} Draft articles stay private until reviewed.</p></header>
      <BlogBrowser posts={posts} />
      {settings.newsletterEnabled && <BlogNewsletter notice={subscriptionNotice} />}
    </div>
  );
}
