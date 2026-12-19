import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { projects } from "@/data/projects";
import { getPublishedPosts } from "@/lib/blog";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/about", "/projects", "/skills", "/blog", "/resume", "/contact", "/uses", "/now"];
  const posts = await getPublishedPosts();
  return [
    ...pages.map((path) => ({ url: `${site.siteUrl}${path}`, lastModified: new Date(), changeFrequency: path === "" ? "weekly" as const : "monthly" as const, priority: path === "" ? 1 : 0.6 })),
    ...projects.map((project) => ({ url: `${site.siteUrl}/projects/${project.slug}`, lastModified: new Date(`${project.updatedAt}T12:00:00Z`), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...posts.map((post) => ({ url: `${site.siteUrl}/blog/${post.slug}`, lastModified: new Date(post.updated ?? post.date), changeFrequency: "yearly" as const, priority: 0.5 })),
  ];
}
