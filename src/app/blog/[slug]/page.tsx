import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ListTree } from "lucide-react";
import { notFound, permanentRedirect } from "next/navigation";
import { BlogContent, StructuredBlogContent } from "@/components/mdx-components";
import { BlogInteractions } from "@/components/blog-interactions";
import { BlogViewTracker } from "@/components/blog-view-tracker";
import { BlogComments } from "@/components/blog-comments";
import { getPublishedPost, getPublishedPosts, getSlugRedirect } from "@/lib/blog";
import { site } from "@/config/site";
import { getBlogSettings } from "@/lib/blog-settings";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([getPublishedPost(slug), getBlogSettings()]);
  if (!post) return { title: "Article not found", robots: { index: false, follow: false } };
  const socialImage = post.ogImage || post.coverImage;
  return {
    title: post.seoTitle || post.title,
    description: post.description || settings.defaultSeoDescription || "",
    alternates: { canonical: post.canonicalUrl || `/blog/${post.slug}` },
    openGraph: { type: "article", title: post.seoTitle || post.title, description: post.description, publishedTime: post.date, modifiedTime: post.updated, images: socialImage ? [socialImage] : undefined },
  };
}

function getHeadings(source: string) {
  return source.split("\n").filter((line) => /^##\s/.test(line)).map((line) => {
    const title = line.replace(/^##\s+/, "").trim();
    return { title, id: title.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-") };
  });
}

export default async function BlogArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, settings] = await Promise.all([getPublishedPost(slug), getBlogSettings()]);
  if (!post) {
    const redirectTo = await getSlugRedirect(slug);
    if (redirectTo) permanentRedirect(`/blog/${redirectTo}`);
    notFound();
  }
  const headings = post.structuredContent ? getStructuredHeadings(post.structuredContent) : getHeadings(post.content);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: { "@type": "Person", name: settings.authorName, url: site.siteUrl },
    mainEntityOfPage: `${site.siteUrl}/blog/${post.slug}`,
    image: post.coverImage,
  };
  const posts = await getPublishedPosts();
  const index = posts.findIndex((item) => item.slug === slug);
  const previous = posts[index + 1];
  const next = posts[index - 1];
  const related = posts.filter((item) => item.slug !== post.slug && (item.category === post.category || item.tags.some((tag) => post.tags.includes(tag)))).slice(0, 3);
  return (
    <div className="container page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <Link className="text-link" href="/blog"><ArrowLeft size={14} /> Engineering journal</Link>
      <BlogViewTracker slug={post.slug} />
      <header className="article-heading" style={{ marginTop: 31 }}>
        <span className="section-kicker">{post.category}</span><h1>{post.title}</h1><p>{post.description}</p>
        <div className="article-meta"><span>{settings.authorName}</span><span>{post.date}</span><span>{post.readingTime} min read</span>{post.updated && post.updated !== post.date && <span>Updated {post.updated}</span>}{typeof post.viewCount === "number" && <span>{post.viewCount} views</span>}</div>
        {settings.authorBiography && <p className="article-author-bio">{settings.authorBiography}</p>}
        <BlogInteractions slug={post.slug} title={post.title} />
      </header>
      {post.coverImage && <div className="article-cover"><Image src={post.coverImage} alt={post.coverImageAlt || post.title} width={1200} height={675} sizes="(max-width: 760px) 100vw, 1120px" priority /></div>}
      <div className="article-layout">
        {headings.length > 0 && <aside className="article-toc"><h2><ListTree size={13} /> On this page</h2>{headings.map((heading) => <a key={heading.id} href={`#${heading.id}`}>{heading.title}</a>)}</aside>}
        <article className="prose article-content">{post.structuredContent ? <StructuredBlogContent content={post.structuredContent} /> : <BlogContent source={post.content} />}</article>
      </div>
      {(previous || next) && <nav className="article-pagination" aria-label="Article navigation">{previous ? <Link className="panel" href={`/blog/${previous.slug}`}><span className="section-kicker">Previous</span><strong>{previous.title}</strong></Link> : <span />}{next ? <Link className="panel" href={`/blog/${next.slug}`}><span className="section-kicker">Next</span><strong>{next.title}</strong></Link> : <span />}</nav>}
      {related.length > 0 && <section className="related-articles"><div className="section-header"><div><span className="section-kicker">Keep reading</span><h2>Related articles</h2></div></div><div className="article-grid">{related.map((item) => <Link className="article-card" href={`/blog/${item.slug}`} key={item.slug}><span className="section-kicker">{item.category}</span><h3>{item.title}</h3><p>{item.description}</p></Link>)}</div></section>}
      {post.commentsEnabled && typeof post.commentCount === "number" && settings.commentsEnabled && <BlogComments slug={post.slug} />}
    </div>
  );
}

function getStructuredHeadings(content: Record<string, unknown>) {
  const headings: Array<{ title: string; id: string }> = [];
  const visit = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    const current = node as { type?: unknown; content?: unknown; text?: unknown };
    if (current.type === "heading" && Array.isArray(current.content)) {
      const title = current.content.map((child) => {
        if (!child || typeof child !== "object") return "";
        return typeof (child as { text?: unknown }).text === "string" ? (child as { text: string }).text : "";
      }).join("");
      headings.push({ title, id: title.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-") });
    }
    if (Array.isArray(current.content)) current.content.forEach(visit);
  };
  visit(content);
  return headings;
}
