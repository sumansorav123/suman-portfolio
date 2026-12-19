import { getPublishedPosts } from "@/lib/blog";
import { site } from "@/config/site";

export const dynamic = "force-dynamic";

function xmlEscape(value: string) {
  return value.replace(/[<>&'"]/g, (character) => ({
    "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;",
  })[character] ?? character);
}

export async function GET() {
  const posts = await getPublishedPosts();
  const items = posts.map((post) => `<item><title>${xmlEscape(post.title)}</title><link>${site.siteUrl}/blog/${post.slug}</link><guid>${site.siteUrl}/blog/${post.slug}</guid><description>${xmlEscape(post.description)}</description><pubDate>${new Date(post.date).toUTCString()}</pubDate><category>${xmlEscape(post.category)}</category></item>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${xmlEscape(site.name)} — Engineering Journal</title><link>${site.siteUrl}/blog</link><description>Notes on data engineering, Python, SQL, analytics, and software development.</description><language>en</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } });
}
