import { z } from "zod";

const allowedNodes = new Set([
  "doc",
  "paragraph",
  "text",
  "heading",
  "bulletList",
  "orderedList",
  "listItem",
  "blockquote",
  "codeBlock",
  "horizontalRule",
  "hardBreak",
  "image",
  "table",
  "tableRow",
  "tableHeader",
  "tableCell",
  "taskList",
  "taskItem",
]);
const allowedMarks = new Set(["bold", "italic", "strike", "underline", "code", "highlight", "link"]);
const safeEditorUrl = (value: string, allowRelative: boolean) => {
  if (allowRelative && value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || (allowRelative && url.protocol === "mailto:");
  } catch {
    return false;
  }
};

export function isSafeEditorDocument(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  let nodeCount = 0;
  let textLength = 0;

  function visit(node: unknown, depth: number): boolean {
    if (!node || typeof node !== "object" || Array.isArray(node) || depth > 30) return false;
    nodeCount += 1;
    if (nodeCount > 10_000) return false;
    const candidate = node as Record<string, unknown>;
    if (typeof candidate.type !== "string" || !allowedNodes.has(candidate.type)) return false;
    if (candidate.text !== undefined) {
      if (typeof candidate.text !== "string") return false;
      textLength += candidate.text.length;
      if (textLength > 500_000) return false;
    }
    if (candidate.marks !== undefined) {
      if (!Array.isArray(candidate.marks) || candidate.marks.length > 10) return false;
      for (const mark of candidate.marks) {
        if (!mark || typeof mark !== "object" || Array.isArray(mark)) return false;
        const markValue = mark as Record<string, unknown>;
        if (typeof markValue.type !== "string" || !allowedMarks.has(markValue.type)) return false;
        if (markValue.type === "link") {
          const href = (markValue.attrs as Record<string, unknown> | undefined)?.href;
          if (typeof href !== "string" || !safeEditorUrl(href, true)) return false;
        }
      }
    }
    if (candidate.type === "image") {
      const src = (candidate.attrs as Record<string, unknown> | undefined)?.src;
      if (typeof src !== "string" || !isSafeImageUrl(src)) return false;
    }
    if (candidate.content !== undefined) {
      if (!Array.isArray(candidate.content) || candidate.content.length > 10_000) return false;
      if (!candidate.content.every((child) => visit(child, depth + 1))) return false;
    }
    return true;
  }

  return visit(value, 0) && (value as Record<string, unknown>).type === "doc";
}

export const articleInputSchema = z.object({
  id: z.string().cuid().optional(),
  expectedUpdatedAt: z.string().datetime().optional(),
  title: z.string().trim().max(200).default(""),
  slug: z.string().trim().min(1).max(150).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  excerpt: z.string().trim().max(320).default(""),
  content: z.unknown().refine(isSafeEditorDocument, "Article content contains unsupported or unsafe blocks."),
  coverImage: z.string().trim().max(2048).nullable().optional().refine(isSafeImageUrl, "Choose a Cloudinary image or a local site image."),
  coverImageAlt: z.string().trim().max(250).default(""),
  categoryId: z.string().cuid().nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
  featured: z.boolean().default(false),
  commentsEnabled: z.boolean().default(true),
  seoTitle: z.string().trim().max(200).nullable().optional(),
  seoDescription: z.string().trim().max(320).nullable().optional(),
  canonicalUrl: z.string().url().max(2048).nullable().optional().refine(isHttpUrl, "Canonical URL must use HTTP or HTTPS."),
  ogImage: z.string().trim().max(2048).nullable().optional().refine(isSafeImageUrl, "Choose a Cloudinary image or a local site image."),
});

function isHttpUrl(value: string | null | undefined) {
  if (!value) return true;
  try { return ["http:", "https:"].includes(new URL(value).protocol); }
  catch { return false; }
}

function isSafeImageUrl(value: string | null | undefined) {
  if (!value) return true;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "res.cloudinary.com";
  } catch {
    return false;
  }
}

export type ArticleInput = z.infer<typeof articleInputSchema>;
