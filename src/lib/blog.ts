import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { db, isDatabaseConfigured } from "@/lib/db";

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  category: string;
  tags: string[];
  readingTime: number;
  featured?: boolean;
  content: string;
  structuredContent?: Record<string, unknown>;
  coverImage?: string | null;
  coverImageAlt?: string;
  seoTitle?: string | null;
  ogImage?: string | null;
  canonicalUrl?: string | null;
  commentsEnabled?: boolean;
  commentCount?: number;
  viewCount?: number;
};

const blogDirectory = path.join(process.cwd(), "content", "blog");

async function readPost(fileName: string): Promise<BlogPost | null> {
  const raw = await fs.readFile(path.join(blogDirectory, fileName), "utf8");
  const { data, content } = matter(raw);
  if (data.status !== "published") return null;
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return {
    slug: fileName.replace(/\.mdx?$/, ""),
    title: String(data.title ?? ""),
    description: String(data.description ?? ""),
    date: String(data.date ?? ""),
    updated: data.updated ? String(data.updated) : undefined,
    category: String(data.category ?? "Engineering"),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    readingTime: Math.max(1, Math.ceil(words / 220)),
    featured: Boolean(data.featured),
    content,
  };
}

async function getFilePosts(): Promise<BlogPost[]> {
  try {
    const files = await fs.readdir(blogDirectory);
    const posts = await Promise.all(files.filter((file) => /\.mdx?$/.test(file)).map(readPost));
    return posts.filter((post): post is BlogPost => post !== null);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function getDatabasePosts(): Promise<BlogPost[]> {
  if (!isDatabaseConfigured()) return [];
  const rows = await db.post.findMany({
    where: { status: "PUBLISHED", publishedAt: { lte: new Date() } },
    include: {
      category: { select: { name: true } },
      tags: { include: { tag: { select: { name: true } } } },
      publishedRevision: true,
      _count: { select: { views: true, comments: { where: { status: "APPROVED" } } } },
    },
    orderBy: { publishedAt: "desc" },
  });
  return rows.map((post) => {
    const revision = post.publishedRevision;
    return {
      slug: revision?.slug || post.slug,
      title: revision?.title ?? post.title,
      description: revision?.seoDescription || revision?.excerpt || post.seoDescription || post.excerpt,
      date: post.publishedAt?.toISOString().slice(0, 10) ?? post.createdAt.toISOString().slice(0, 10),
      updated: revision?.createdAt.toISOString().slice(0, 10) ?? post.updatedAt.toISOString().slice(0, 10),
      category: revision?.categoryName || post.category?.name || "Engineering",
      tags: revision?.tags ?? post.tags.map(({ tag }) => tag.name),
      readingTime: revision?.readingTime ?? Math.max(1, Math.ceil(post.wordCount / 220)),
      featured: revision?.featured ?? post.featured,
      content: "",
      structuredContent: (revision?.content ?? post.publishedContent ?? post.structuredContent) as Record<string, unknown>,
      coverImage: revision?.coverImage ?? post.coverImage,
      coverImageAlt: revision?.coverImageAlt ?? post.coverImageAlt,
      seoTitle: revision?.seoTitle ?? post.seoTitle,
      ogImage: revision?.ogImage ?? post.ogImage,
      canonicalUrl: revision?.canonicalUrl ?? post.canonicalUrl,
      commentsEnabled: revision?.commentsEnabled ?? post.commentsEnabled,
      commentCount: post._count.comments,
      viewCount: post._count.views,
    };
  });
}

export async function getPublishedPosts(): Promise<BlogPost[]> {
  const [databasePosts, filePosts] = await Promise.all([getDatabasePosts(), getFilePosts()]);
  const postsBySlug = new Map(filePosts.map((post) => [post.slug, post]));
  for (const post of databasePosts) postsBySlug.set(post.slug, post);
  return [...postsBySlug.values()].sort((a, b) => b.date.localeCompare(a.date));
}

export async function getPublishedPost(slug: string): Promise<BlogPost | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  if (isDatabaseConfigured()) {
    const row = await db.post.findFirst({
      where: {
        status: "PUBLISHED",
        publishedAt: { lte: new Date() },
        OR: [
          { publishedRevision: { is: { slug } } },
          { publishedRevisionId: null, slug },
        ],
      },
      include: {
        category: { select: { name: true } },
        tags: { include: { tag: { select: { name: true } } } },
        publishedRevision: true,
        _count: { select: { views: true, comments: { where: { status: "APPROVED" } } } },
      },
    });
    if (row) {
      const revision = row.publishedRevision;
      return {
        slug: revision?.slug || row.slug,
        title: revision?.title ?? row.title,
        description: revision?.seoDescription || revision?.excerpt || row.seoDescription || row.excerpt,
        date: row.publishedAt?.toISOString().slice(0, 10) ?? row.createdAt.toISOString().slice(0, 10),
        updated: revision?.createdAt.toISOString().slice(0, 10) ?? row.updatedAt.toISOString().slice(0, 10),
        category: revision?.categoryName || row.category?.name || "Engineering",
        tags: revision?.tags ?? row.tags.map(({ tag }) => tag.name),
        readingTime: revision?.readingTime ?? Math.max(1, Math.ceil(row.wordCount / 220)),
        featured: revision?.featured ?? row.featured,
        content: "",
        structuredContent: (revision?.content ?? row.publishedContent ?? row.structuredContent) as Record<string, unknown>,
        coverImage: revision?.coverImage ?? row.coverImage,
        coverImageAlt: revision?.coverImageAlt ?? row.coverImageAlt,
        seoTitle: revision?.seoTitle ?? row.seoTitle,
        ogImage: revision?.ogImage ?? row.ogImage,
        canonicalUrl: revision?.canonicalUrl ?? row.canonicalUrl,
        commentsEnabled: revision?.commentsEnabled ?? row.commentsEnabled,
        commentCount: row._count.comments,
        viewCount: row._count.views,
      };
    }
  }

  try {
    return await readPost(`${slug}.mdx`);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function getSlugRedirect(slug: string) {
  if (!isDatabaseConfigured()) return null;
  const redirect = await db.slugRedirect.findUnique({ where: { oldSlug: slug }, select: { newSlug: true } });
  return redirect?.newSlug ?? null;
}
