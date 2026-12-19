import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { PrismaClient } from "@prisma/client";
import { MarkdownManager, Markdown } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import Highlight from "@tiptap/extension-highlight";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import { createLowlight } from "lowlight";
import python from "highlight.js/lib/languages/python";
import sql from "highlight.js/lib/languages/sql";
import javascript from "highlight.js/lib/languages/javascript";
import typescript from "highlight.js/lib/languages/typescript";
import json from "highlight.js/lib/languages/json";
import bash from "highlight.js/lib/languages/bash";
import powershell from "highlight.js/lib/languages/powershell";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, "..");
const sourceRoot = path.join(projectRoot, "content", "blog");
const shouldImport = process.argv.includes("--apply");
const lowlight = createLowlight({ python, sql, javascript, typescript, json, bash, powershell });
const markdown = new MarkdownManager({
  extensions: [
    StarterKit.configure({ codeBlock: false, link: false, underline: false }),
    Underline,
    Highlight,
    LinkExtension.configure({ openOnClick: false, autolink: true, protocols: ["https", "mailto"] }),
    CodeBlockLowlight.configure({ lowlight, defaultLanguage: "plaintext" }),
    ImageExtension.configure({ allowBase64: false }),
    Table.configure({ resizable: true }),
    TableRow,
    TableHeader,
    TableCell,
    TaskList,
    TaskItem.configure({ nested: true }),
    TextAlign.configure({ types: ["heading", "paragraph"] }),
    Markdown,
  ],
});

const allowedNodes = new Set([
  "doc", "paragraph", "text", "heading", "bulletList", "orderedList", "listItem",
  "blockquote", "codeBlock", "horizontalRule", "hardBreak", "image", "table",
  "tableRow", "tableHeader", "tableCell", "taskList", "taskItem",
]);
const allowedMarks = new Set(["bold", "italic", "strike", "underline", "code", "highlight", "link"]);

function isSafeUrl(value, image = false) {
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return image
      ? url.protocol === "https:" && url.hostname === "res.cloudinary.com"
      : url.protocol === "https:" || url.protocol === "mailto:";
  } catch {
    return false;
  }
}

function validateContent(content) {
  let count = 0;
  let textLength = 0;
  function visit(node, depth = 0) {
    if (!node || typeof node !== "object" || Array.isArray(node) || depth > 30 || ++count > 10000) return false;
    if (typeof node.type !== "string" || !allowedNodes.has(node.type)) return false;
    if (typeof node.text === "string") {
      textLength += node.text.length;
      if (textLength > 500000) return false;
    }
    if (node.marks !== undefined) {
      if (!Array.isArray(node.marks)) return false;
      for (const mark of node.marks) {
        if (!mark || !allowedMarks.has(mark.type)) return false;
        if (mark.type === "link" && (typeof mark.attrs?.href !== "string" || !isSafeUrl(mark.attrs.href))) return false;
      }
    }
    if (node.type === "image" && (typeof node.attrs?.src !== "string" || !isSafeUrl(node.attrs.src, true))) return false;
    return node.content === undefined || (Array.isArray(node.content) && node.content.every((child) => visit(child, depth + 1)));
  }
  return content?.type === "doc" && visit(content);
}

async function findMarkdownFiles(directory) {
  let entries;
  try {
    entries = await fs.readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  const found = [];
  for (const entry of entries) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) found.push(...await findMarkdownFiles(file));
    else if (/\.(md|mdx)$/i.test(entry.name)) found.push(file);
  }
  return found;
}

function textFromContent(node) {
  if (!node || typeof node !== "object") return "";
  return `${typeof node.text === "string" ? node.text : ""} ${(node.content ?? []).map(textFromContent).join(" ")}`;
}

function slugify(value) {
  return value.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 150);
}

const files = await findMarkdownFiles(sourceRoot);
const records = [];
for (const file of files) {
  const raw = await fs.readFile(file, "utf8");
  const { data, content } = matter(raw);
  const status = String(data.status ?? "draft").toUpperCase();
  const title = String(data.title ?? path.basename(file, path.extname(file))).trim();
  const slug = path.basename(file, path.extname(file)).toLowerCase();
  const unsupported = [...new Set([...content.matchAll(/<([A-Z][A-Za-z0-9.]*)\b/g)].map((match) => match[1]))];
  if (!["DRAFT", "PUBLISHED"].includes(status)) {
    records.push({ file: path.relative(projectRoot, file), slug, status, result: "skipped: unsupported status", unsupported });
    continue;
  }
  let structuredContent;
  let conversionError;
  try {
    structuredContent = markdown.parse(content);
    if (!validateContent(structuredContent)) conversionError = "Converted content contains unsupported or unsafe nodes.";
  } catch (error) {
    conversionError = error instanceof Error ? error.message : "Markdown conversion failed.";
  }
  const rawDate = data.date ? new Date(data.date) : new Date();
  if (!Number.isFinite(rawDate.getTime())) conversionError = "Invalid frontmatter publication date.";
  const coverImage = data.coverImage ?? data.cover ?? null;
  if (typeof coverImage === "string" && !isSafeUrl(coverImage, true)) conversionError = "Cover image must be a local path or Cloudinary HTTPS URL.";
  records.push({
    file: path.relative(projectRoot, file),
    slug,
    title,
    status,
    date: Number.isFinite(rawDate.getTime()) ? rawDate.toISOString() : null,
    category: String(data.category ?? ""),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    coverImage,
    wordCount: structuredContent ? textFromContent(structuredContent).trim().split(/\s+/).filter(Boolean).length : 0,
    result: conversionError ? `conversion error: ${conversionError}` : shouldImport ? "pending import" : "dry run",
    unsupported,
    structuredContent,
    description: String(data.description ?? ""),
    featured: Boolean(data.featured),
    seoTitle: data.seoTitle ? String(data.seoTitle) : null,
    seoDescription: data.seoDescription ? String(data.seoDescription) : null,
    coverImageAlt: data.coverImageAlt ? String(data.coverImageAlt) : "",
  });
}

if (shouldImport && records.some((record) => record.result === "pending import") && !process.env.DATABASE_URL) {
  throw new Error("Set DATABASE_URL before importing. Dry runs do not need a database.");
}

if (shouldImport) {
  const prisma = new PrismaClient();
  try {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    if (!adminEmail) throw new Error("Set ADMIN_EMAIL to the allowlisted administrator email.");
    const admin = await prisma.user.findUnique({ where: { email: adminEmail }, select: { id: true } });
    if (!admin) throw new Error("The administrator must sign in once before MDX articles can be imported.");
    for (const record of records.filter((item) => item.result === "pending import")) {
      try {
        const imported = await prisma.$transaction(async (tx) => {
        if (await tx.post.findUnique({ where: { slug: record.slug }, select: { id: true } })) return false;
        const categoryName = record.category.trim();
        const category = categoryName
          ? await tx.category.upsert({ where: { slug: slugify(categoryName) }, create: { name: categoryName, slug: slugify(categoryName) }, update: {} })
          : null;
        const tags = await Promise.all(record.tags.map((name) => {
          const slug = slugify(name);
          return slug ? tx.tag.upsert({ where: { slug }, create: { name, slug }, update: {} }) : null;
        }));
        const content = record.structuredContent;
        const plainText = textFromContent(content).trim();
        const words = plainText.split(/\s+/).filter(Boolean).length;
        const date = new Date(record.date);
        const post = await tx.post.create({
          data: {
            title: record.title,
            slug: record.slug,
            excerpt: record.description,
            structuredContent: content,
            publishedContent: record.status === "PUBLISHED" ? content : undefined,
            coverImage: typeof record.coverImage === "string" ? record.coverImage : null,
            coverImageAlt: record.coverImageAlt,
            authorId: admin.id,
            categoryId: category?.id,
            status: record.status,
            featured: record.featured,
            seoTitle: record.seoTitle,
            seoDescription: record.seoDescription,
            wordCount: words,
            readingTime: Math.max(1, Math.ceil(words / 220)),
            publishedAt: record.status === "PUBLISHED" ? date : null,
            createdAt: date,
            updatedAt: date,
            tags: { create: tags.filter(Boolean).map((tag) => ({ tag: { connect: { id: tag.id } } })) },
          },
        });
        if (record.status === "PUBLISHED") {
          const revision = await tx.postRevision.create({
            data: {
              postId: post.id,
              title: record.title,
              slug: record.slug,
              excerpt: record.description,
              content,
              coverImage: typeof record.coverImage === "string" ? record.coverImage : null,
              coverImageAlt: record.coverImageAlt,
              categoryName: categoryName,
              tags: record.tags,
              featured: record.featured,
              seoTitle: record.seoTitle,
              seoDescription: record.seoDescription,
              readingTime: post.readingTime,
              wordCount: words,
              createdAt: date,
            },
          });
          await tx.post.update({ where: { id: post.id }, data: { publishedRevisionId: revision.id } });
        }
        return true;
        });
        record.result = imported ? "imported" : "skipped: slug already exists";
      } catch (error) {
        record.result = `import failed: ${error instanceof Error ? error.message : "unknown error"}`;
      }
    }
  } finally {
    await prisma.$disconnect();
  }
}

for (const record of records) delete record.structuredContent;
console.log(JSON.stringify({ mode: shouldImport ? "import" : "dry-run", sourceRoot: path.relative(projectRoot, sourceRoot), records }, null, 2));
if (records.some((record) => record.result.startsWith("conversion error") || record.result.startsWith("import failed"))) process.exitCode = 1;
