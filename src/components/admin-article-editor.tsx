"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { EditorContent, useEditor } from "@tiptap/react";
import type { JSONContent } from "@tiptap/core";
import type { ReactNode } from "react";
import StarterKit from "@tiptap/starter-kit";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import Highlight from "@tiptap/extension-highlight";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import { Markdown } from "@tiptap/markdown";
import { createLowlight } from "lowlight";
import python from "highlight.js/lib/languages/python";
import sql from "highlight.js/lib/languages/sql";
import javascript from "highlight.js/lib/languages/javascript";
import typescript from "highlight.js/lib/languages/typescript";
import json from "highlight.js/lib/languages/json";
import bash from "highlight.js/lib/languages/bash";
import powershell from "highlight.js/lib/languages/powershell";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  FileDown,
  FileUp,
  Heading2,
  Heading3,
  Highlighter,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Table2,
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  changeArticleStatus,
  publishArticle,
  saveArticle,
  sendArticleNewsletter,
  scheduleArticle,
} from "@/app/admin/blog/actions";

const lowlight = createLowlight({ python, sql, javascript, typescript, json, bash, powershell });
const emptyDocument: JSONContent = { type: "doc", content: [{ type: "paragraph" }] };

type CategoryOption = { id: string; name: string };
type MediaOption = { id: string; secureUrl: string; altText: string; caption: string };
type EditorForm = {
  title: string;
  slug: string;
  excerpt: string;
  content: JSONContent;
  coverImage: string;
  coverImageAlt: string;
  categoryId: string;
  tags: string;
  featured: boolean;
  commentsEnabled: boolean;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  ogImage: string;
};
type SaveResult = { ok: true; id: string; slug: string; updatedAt: string } | { ok: false; error: string; conflict?: boolean };

function slugify(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 150);
}

function localIndiaTime(value?: string) {
  const date = value ? new Date(value) : new Date(Date.now() + 60 * 60 * 1000);
  return new Date(date.getTime() + 330 * 60 * 1000).toISOString().slice(0, 16);
}

export function AdminArticleEditor({
  article,
  categories,
  existingTags,
}: {
  article?: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    structuredContent: JSONContent;
    coverImage: string | null;
    coverImageAlt: string;
    categoryId: string | null;
    tags: string[];
    featured: boolean;
    commentsEnabled: boolean;
    seoTitle: string | null;
    seoDescription: string | null;
    canonicalUrl: string | null;
    ogImage: string | null;
    updatedAt: string;
    status: string;
  };
  categories: CategoryOption[];
  existingTags: string[];
}) {
  const router = useRouter();
  const [form, setForm] = useState<EditorForm>({
    title: article?.title ?? "",
    slug: article?.slug ?? "untitled",
    excerpt: article?.excerpt ?? "",
    content: article?.structuredContent ?? emptyDocument,
    coverImage: article?.coverImage ?? "",
    coverImageAlt: article?.coverImageAlt ?? "",
    categoryId: article?.categoryId ?? "",
    tags: article?.tags.join(", ") ?? "",
    featured: article?.featured ?? false,
    commentsEnabled: article?.commentsEnabled ?? true,
    seoTitle: article?.seoTitle ?? "",
    seoDescription: article?.seoDescription ?? "",
    canonicalUrl: article?.canonicalUrl ?? "",
    ogImage: article?.ogImage ?? "",
  });
  const [saveState, setSaveState] = useState("Saved");
  const [error, setError] = useState("");
  const [focusMode, setFocusMode] = useState(false);
  const [scheduleValue, setScheduleValue] = useState(localIndiaTime());
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [mediaAssets, setMediaAssets] = useState<MediaOption[]>([]);
  const [mediaPickerMode, setMediaPickerMode] = useState<"cover" | "inline" | null>(null);
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const formRef = useRef(form);
  const articleRef = useRef({ id: article?.id, updatedAt: article?.updatedAt });
  const version = useRef(0);
  const savedVersion = useRef(0);
  const savePromise = useRef<Promise<SaveResult> | null>(null);
  const saveAction = useRef<() => Promise<SaveResult>>(async () => ({ ok: false, error: "Save is not ready." }));
  const slugManuallyEdited = useRef(Boolean(article));

  const update = useCallback(<K extends keyof EditorForm>(key: K, value: EditorForm[K]) => {
    const next = { ...formRef.current, [key]: value };
    formRef.current = next;
    setForm(next);
    version.current += 1;
    setSaveState("Unsaved changes");
    setError("");
  }, []);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ codeBlock: false, link: false, underline: false }),
      Underline,
      Highlight,
      LinkExtension.configure({ openOnClick: false, autolink: true, protocols: ["https", "mailto"] }),
      Placeholder.configure({ placeholder: "Start writing your article…" }),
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
    content: article?.structuredContent ?? emptyDocument,
    onUpdate: ({ editor: current }) => update("content", current.getJSON()),
    editorProps: { attributes: { class: "admin-editor-content", spellcheck: "true" } },
  });

  const saveCurrent = useCallback(async (): Promise<SaveResult> => {
    if (savePromise.current) {
      await savePromise.current;
      if (savedVersion.current < version.current) return saveAction.current();
      return { ok: true, id: articleRef.current.id ?? "", slug: formRef.current.slug, updatedAt: articleRef.current.updatedAt ?? "" };
    }

    const savedAtVersion = version.current;
    const current = formRef.current;
    const rawTags = [...new Set(current.tags.split(",").map((tag) => tag.trim()).filter(Boolean))];
    setSaveState("Saving");
    setError("");
    const operation = saveArticle({
      id: articleRef.current.id,
      expectedUpdatedAt: articleRef.current.updatedAt,
      title: current.title,
      slug: current.slug || slugify(current.title) || "untitled",
      excerpt: current.excerpt,
      content: current.content,
      coverImage: current.coverImage || null,
      coverImageAlt: current.coverImageAlt,
      categoryId: current.categoryId || null,
      tags: rawTags,
      featured: current.featured,
      commentsEnabled: current.commentsEnabled,
      seoTitle: current.seoTitle || null,
      seoDescription: current.seoDescription || null,
      canonicalUrl: current.canonicalUrl || null,
      ogImage: current.ogImage || null,
    }) as Promise<SaveResult>;
    savePromise.current = operation;

    let result: SaveResult;
    try {
      result = await operation;
    } catch (saveError) {
      savePromise.current = null;
      setSaveState("Save failed");
      setError(saveError instanceof Error ? saveError.message : "The article could not be saved.");
      return { ok: false, error: "The article could not be saved." };
    }
    savePromise.current = null;

    if (!result.ok) {
      setSaveState("Save failed");
      setError(result.error);
      return result;
    }

    articleRef.current = { id: result.id, updatedAt: result.updatedAt };
    savedVersion.current = savedAtVersion;
    if (version.current === savedAtVersion) setSaveState("Saved");
    else setSaveState("Unsaved changes");
    router.replace(`/admin/blog/${result.id}/edit`, { scroll: false });
    return result;
  }, [router]);

  useEffect(() => {
    saveAction.current = saveCurrent;
  }, [saveCurrent]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void saveAction.current(); }, 1400);
    return () => window.clearTimeout(timer);
  }, [form]);

  useEffect(() => {
    const preventRefresh = (event: BeforeUnloadEvent) => {
      if (version.current !== savedVersion.current) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", preventRefresh);
    return () => window.removeEventListener("beforeunload", preventRefresh);
  }, []);

  async function saveAndPublish() {
    const saved = await saveCurrent();
    if (!saved.ok) return;
    try {
      await publishArticle(saved.id);
      router.push("/admin/blog");
    } catch (publishError) {
      setError(publishError instanceof Error ? publishError.message : "Could not publish the article.");
    }
  }

  async function saveAndSchedule() {
    const saved = await saveCurrent();
    if (!saved.ok) return;
    const date = new Date(`${scheduleValue}:00+05:30`);
    if (!Number.isFinite(date.getTime()) || date <= new Date()) {
      setError("Choose a future publication time in India Standard Time.");
      return;
    }
    try {
      const result = await scheduleArticle(saved.id, date.toISOString());
      if (!result.ok) throw new Error(result.error);
      router.push("/admin/blog?status=SCHEDULED");
    } catch (scheduleError) {
      setError(scheduleError instanceof Error ? scheduleError.message : "Could not schedule the article.");
    }
  }

  async function openPreview() {
    const saved = await saveCurrent();
    if (saved.ok) router.push(`/admin/blog/${saved.id}/preview`);
  }

  async function sendNewsletter() {
    if (!article?.id || !window.confirm("Send this published article to all confirmed subscribers? This sends real email and cannot be undone.")) return;
    setNewsletterMessage("Sending…");
    try {
      const result = await sendArticleNewsletter(article.id, "SEND_TO_CONFIRMED_SUBSCRIBERS");
      setNewsletterMessage(`Sent to ${result.sent} confirmed subscriber${result.sent === 1 ? "" : "s"}.`);
    } catch (sendError) {
      setNewsletterMessage(sendError instanceof Error ? sendError.message : "The newsletter could not be sent.");
    }
  }

  async function openMediaPicker(mode: "cover" | "inline") {
    setError("");
    try {
      const response = await fetch("/api/admin/media", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not load the media library.");
      setMediaAssets(result);
      setMediaPickerMode(mode);
    } catch (pickerError) {
      setError(pickerError instanceof Error ? pickerError.message : "Could not load the media library.");
    }
  }

  function importMarkdown(file?: File) {
    if (!file || !editor) return;
    void file.text().then((markdown) => {
      const content = editor.storage.markdown.manager.parse(markdown);
      editor.commands.setContent(content);
    }).catch(() => setError("Markdown could not be imported."));
  }

  function exportMarkdown() {
    if (!editor) return;
    const markdown = editor.storage.markdown.manager.serialize(editor.getJSON());
    const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${form.slug || "article"}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const toolbarButton = (label: string, icon: ReactNode, action: () => void, active = false) => (
    <button className={`admin-editor-tool${active ? " active" : ""}`} type="button" aria-label={label} title={label} onMouseDown={(event) => event.preventDefault()} onClick={action}>{icon}</button>
  );

  return (
    <div className={`admin-editor-page${focusMode ? " focus-mode" : ""}`}>
      <header className="admin-editor-topbar">
        <Link href="/admin/blog" className="admin-editor-back">← <span>Articles</span></Link>
        <span className={`admin-save-status ${saveState === "Save failed" ? "failed" : ""}`} role="status"><i />{saveState}</span>
        <div className="admin-editor-actions">
          <button type="button" className="button button-outline button-small" onClick={() => setFocusMode((value) => !value)}>{focusMode ? "Exit focus" : "Focus mode"}</button>
          <button type="button" className="button button-outline button-small" onClick={() => void openPreview()}>Preview</button>
          {article?.id && <Link href={`/admin/blog/${article.id}/revisions`} className="button button-outline button-small">History</Link>}
          <button type="button" className="button button-small" onClick={() => void saveAndPublish()}>{article?.status === "PUBLISHED" ? "Publish changes" : "Publish"}</button>
        </div>
      </header>
      <div className="admin-editor-layout">
        <section className="admin-writing-column">
          <div className="admin-writing-area">
            <label className="visually-hidden" htmlFor="article-title">Article title</label>
            <textarea id="article-title" className="admin-title-input" rows={2} placeholder="Untitled article" maxLength={200} value={form.title} onChange={(event) => {
              const nextTitle = event.target.value;
              update("title", nextTitle);
              if (!slugManuallyEdited.current) update("slug", slugify(nextTitle) || "untitled");
            }} />
            <div className="admin-title-meta"><span>{form.title.length} / 200 characters</span><span>{form.content.content?.length ?? 0} blocks</span></div>
            <label className="visually-hidden" htmlFor="article-excerpt">Article description</label>
            <textarea id="article-excerpt" className="admin-excerpt-input" rows={2} placeholder="A short, clear description for article cards and search…" maxLength={320} value={form.excerpt} onChange={(event) => update("excerpt", event.target.value)} />
            <div className="admin-excerpt-meta">{form.excerpt.length} / 320 characters</div>
            <div className="admin-editor-toolbar" role="toolbar" aria-label="Article formatting">
              {toolbarButton("Bold", <Bold size={15} />, () => editor?.chain().focus().toggleBold().run(), editor?.isActive("bold"))}
              {toolbarButton("Italic", <Italic size={15} />, () => editor?.chain().focus().toggleItalic().run(), editor?.isActive("italic"))}
              {toolbarButton("Underline", <UnderlineIcon size={15} />, () => editor?.chain().focus().toggleUnderline().run(), editor?.isActive("underline"))}
              {toolbarButton("Strikethrough", <Strikethrough size={15} />, () => editor?.chain().focus().toggleStrike().run(), editor?.isActive("strike"))}
              {toolbarButton("Highlight", <Highlighter size={15} />, () => editor?.chain().focus().toggleHighlight().run(), editor?.isActive("highlight"))}
              <span className="admin-tool-divider" />
              {toolbarButton("Heading 2", <Heading2 size={16} />, () => editor?.chain().focus().toggleHeading({ level: 2 }).run(), editor?.isActive("heading", { level: 2 }))}
              {toolbarButton("Heading 3", <Heading3 size={16} />, () => editor?.chain().focus().toggleHeading({ level: 3 }).run(), editor?.isActive("heading", { level: 3 }))}
              {toolbarButton("Bullet list", <List size={16} />, () => editor?.chain().focus().toggleBulletList().run(), editor?.isActive("bulletList"))}
              {toolbarButton("Numbered list", <ListOrdered size={16} />, () => editor?.chain().focus().toggleOrderedList().run(), editor?.isActive("orderedList"))}
              {toolbarButton("Checklist", <span aria-hidden="true">☑</span>, () => editor?.chain().focus().toggleTaskList().run(), editor?.isActive("taskList"))}
              {toolbarButton("Blockquote", <Quote size={15} />, () => editor?.chain().focus().toggleBlockquote().run(), editor?.isActive("blockquote"))}
              {toolbarButton("Code block", <Code2 size={15} />, () => editor?.chain().focus().toggleCodeBlock().run(), editor?.isActive("codeBlock"))}
              <span className="admin-tool-divider" />
              {toolbarButton("Align left", <AlignLeft size={15} />, () => editor?.chain().focus().setTextAlign("left").run())}
              {toolbarButton("Align center", <AlignCenter size={15} />, () => editor?.chain().focus().setTextAlign("center").run())}
              {toolbarButton("Align right", <AlignRight size={15} />, () => editor?.chain().focus().setTextAlign("right").run())}
              {toolbarButton("Insert image from media library", <ImagePlus size={15} />, () => void openMediaPicker("inline"))}
              {toolbarButton("Insert table", <Table2 size={15} />, () => editor?.chain().focus().insertTable({ rows: 2, cols: 3, withHeaderRow: true }).run())}
              {toolbarButton("Horizontal divider", <Minus size={15} />, () => editor?.chain().focus().setHorizontalRule().run())}
              <span className="admin-tool-divider" />
              {toolbarButton("Undo", <Undo2 size={15} />, () => editor?.chain().focus().undo().run())}
              {toolbarButton("Redo", <Redo2 size={15} />, () => editor?.chain().focus().redo().run())}
              <label className="admin-editor-tool" title="Import Markdown"><FileUp size={15} /><input className="visually-hidden" type="file" accept=".md,.markdown,text/markdown" onChange={(event) => importMarkdown(event.target.files?.[0])} /></label>
              {toolbarButton("Export Markdown", <FileDown size={15} />, exportMarkdown)}
            </div>
            <EditorContent editor={editor} />
            <div className="admin-editor-footer"><span>Markdown shortcuts work as you type.</span><span>{form.content.content?.reduce((count, node) => count + (node.text?.length ?? 0), 0) ?? 0} characters</span></div>
            {error && <div className="admin-alert" role="alert">{error}</div>}
          </div>
        </section>
        <aside className="admin-settings-column">
          <section className="admin-settings-card"><h2>Article settings</h2>
            <label className="admin-field-label" htmlFor="article-slug">URL slug</label><div className="admin-slug-field"><span>/blog/</span><input id="article-slug" className="input-control" value={form.slug} maxLength={150} onChange={(event) => { slugManuallyEdited.current = true; update("slug", slugify(event.target.value)); }} /></div>
            <label className="admin-field-label" htmlFor="article-category">Category</label><select className="select-control admin-full-field" id="article-category" value={form.categoryId} onChange={(event) => update("categoryId", event.target.value)}><option value="">Uncategorized</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select>
            <label className="admin-field-label" htmlFor="article-tags">Tags</label><input id="article-tags" className="input-control admin-full-field" list="tag-suggestions" value={form.tags} placeholder="Python, SQL, ETL" onChange={(event) => update("tags", event.target.value)} /><datalist id="tag-suggestions">{existingTags.map((tag) => <option key={tag} value={tag} />)}</datalist><small className="admin-field-hint">Separate tags with commas. New tags are saved automatically.</small>
            <label className="admin-field-label" htmlFor="cover-image">Cover image</label><input id="cover-image" className="input-control admin-full-field" value={form.coverImage} placeholder="Choose an image from your library" readOnly />
            <button type="button" className="button button-outline button-small admin-full-field" onClick={() => void openMediaPicker("cover")}>Choose from media library</button>
            <label className="admin-field-label" htmlFor="cover-alt">Cover image alt text</label><input id="cover-alt" className="input-control admin-full-field" value={form.coverImageAlt} maxLength={250} onChange={(event) => update("coverImageAlt", event.target.value)} />
            <label className="admin-toggle"><input type="checkbox" checked={form.featured} onChange={(event) => update("featured", event.target.checked)} /><span>Feature this article</span></label>
            <label className="admin-toggle"><input type="checkbox" checked={form.commentsEnabled} onChange={(event) => update("commentsEnabled", event.target.checked)} /><span>Allow comments</span></label>
            {article?.status === "PUBLISHED" && <div className="admin-published-note">Your live article stays unchanged until you publish these edits.</div>}
          </section>
          <section className="admin-settings-card"><h2>Search & social</h2>
            <label className="admin-field-label" htmlFor="seo-title">SEO title</label><input id="seo-title" className="input-control admin-full-field" value={form.seoTitle} maxLength={200} onChange={(event) => update("seoTitle", event.target.value)} placeholder="Defaults to article title" />
            <label className="admin-field-label" htmlFor="seo-description">SEO description</label><textarea id="seo-description" className="input-control admin-full-field admin-field-textarea" value={form.seoDescription} maxLength={320} onChange={(event) => update("seoDescription", event.target.value)} placeholder="Defaults to article description" />
            <label className="admin-field-label" htmlFor="canonical-url">Canonical URL</label><input id="canonical-url" className="input-control admin-full-field" value={form.canonicalUrl} onChange={(event) => update("canonicalUrl", event.target.value)} placeholder="Optional absolute URL" />
            <label className="admin-field-label" htmlFor="social-image">Social image URL</label><input id="social-image" className="input-control admin-full-field" value={form.ogImage} placeholder="Defaults to cover image" onChange={(event) => update("ogImage", event.target.value)} />
          </section>
          <section className="admin-settings-card"><h2>Publication</h2><p className="admin-publication-copy">All scheduled times use Asia/Kolkata (UTC+05:30).</p>
            <label className="admin-field-label" htmlFor="schedule-time">Schedule date & time</label><input id="schedule-time" className="input-control admin-full-field" type="datetime-local" value={scheduleValue} onChange={(event) => setScheduleValue(event.target.value)} />
            <button type="button" className="button button-outline admin-full-field admin-schedule-button" onClick={() => setScheduleOpen((value) => !value)}>{scheduleOpen ? "Close schedule" : "Schedule article"}</button>
            {scheduleOpen && <button type="button" className="button admin-full-field" onClick={() => void saveAndSchedule()}>Save & schedule</button>}
            {article?.id && article.status === "PUBLISHED" && <><button type="button" className="button button-outline admin-full-field" onClick={() => void sendNewsletter()}>Send to confirmed subscribers</button>{newsletterMessage && <small className="admin-field-hint" role="status">{newsletterMessage}</small>}</>}
            {article?.id && article.status !== "TRASHED" && <button type="button" className="admin-text-danger" onClick={async () => { if (window.confirm("Move this article to trash?")) { await changeArticleStatus(article.id, "trash"); router.push("/admin/blog?status=TRASHED"); } }}>Move to trash</button>}
          </section>
        </aside>
      </div>
      {mediaPickerMode && <div className="admin-media-picker-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setMediaPickerMode(null); }}><section className="admin-media-picker" role="dialog" aria-modal="true" aria-labelledby="media-picker-title"><header><div><span className="section-kicker">Media library</span><h2 id="media-picker-title">Choose an image</h2></div><button type="button" className="admin-icon-button" aria-label="Close media picker" onClick={() => setMediaPickerMode(null)}>×</button></header>{mediaAssets.length ? <div className="admin-media-picker-grid">{mediaAssets.map((asset) => <button type="button" className="admin-media-picker-item" key={asset.id} onClick={() => { if (mediaPickerMode === "cover") { update("coverImage", asset.secureUrl); update("coverImageAlt", asset.altText); } else { editor?.chain().focus().setImage({ src: asset.secureUrl, alt: asset.altText, title: asset.caption }).run(); } setMediaPickerMode(null); }}><span className="admin-media-picker-image"><Image src={asset.secureUrl} alt="" fill sizes="(max-width: 700px) 42vw, 220px" /></span><strong>{asset.altText || asset.secureUrl.split("/").pop()}</strong>{asset.caption && <small>{asset.caption}</small>}</button>)}</div> : <p className="admin-empty">No images yet. Upload one in the <Link href="/admin/media">media library</Link>.</p>}</section></div>}
    </div>
  );
}
