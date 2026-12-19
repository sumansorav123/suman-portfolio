"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, History, RotateCcw } from "lucide-react";
import { restoreArticleRevision } from "@/app/admin/blog/actions";

export type ArticleRevision = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: unknown;
  categoryName: string;
  tags: string[];
  featured: boolean;
  readingTime: number;
  wordCount: number;
  createdAt: string;
};

function contentText(value: unknown): string {
  if (!value || typeof value !== "object") return "";
  const node = value as { text?: unknown; content?: unknown };
  const ownText = typeof node.text === "string" ? node.text : "";
  const children = Array.isArray(node.content) ? node.content.map(contentText).join("") : "";
  return ownText + (children ? `${children}\n` : "");
}

export function AdminRevisionHistory({
  postId,
  postTitle,
  updatedAt,
  revisions,
}: {
  postId: string;
  postTitle: string;
  updatedAt: string;
  revisions: ArticleRevision[];
}) {
  const router = useRouter();
  const [leftId, setLeftId] = useState(revisions[0]?.id ?? "");
  const [rightId, setRightId] = useState(revisions[1]?.id ?? revisions[0]?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const left = revisions.find((revision) => revision.id === leftId);
  const right = revisions.find((revision) => revision.id === rightId);

  async function restore(revision: ArticleRevision) {
    if (!window.confirm(`Restore the version from ${new Date(revision.createdAt).toLocaleString()} to the editor? The current live version will not be changed until you publish.`)) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await restoreArticleRevision(postId, revision.id, updatedAt);
      setMessage("Revision restored to the working draft.");
      router.push(`/admin/blog/${postId}/edit`);
      router.refresh();
    } catch (restoreError) {
      setError(restoreError instanceof Error ? restoreError.message : "Could not restore this version.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-page-heading">
        <div><span className="section-kicker">Article history</span><h1>Revision history</h1><p>{postTitle}</p></div>
        <Link className="button button-outline" href={`/admin/blog/${postId}/edit`}>Back to editor</Link>
      </header>
      {message && <div className="admin-notice" role="status"><Check size={14} />{message}</div>}
      {error && <div className="admin-alert" role="alert">{error}</div>}
      {revisions.length > 1 && <section className="admin-panel admin-revision-compare">
        <div className="admin-panel-heading"><div><span className="section-kicker">Compare</span><h2>Choose two versions</h2></div></div>
        <div className="admin-revision-selects">
          <label>Older / version A<select className="select-control" value={leftId} onChange={(event) => setLeftId(event.target.value)}>{revisions.map((revision) => <option value={revision.id} key={revision.id}>{new Date(revision.createdAt).toLocaleString()}</option>)}</select></label>
          <label>Newer / version B<select className="select-control" value={rightId} onChange={(event) => setRightId(event.target.value)}>{revisions.map((revision) => <option value={revision.id} key={revision.id}>{new Date(revision.createdAt).toLocaleString()}</option>)}</select></label>
        </div>
        {left && right && <div className="admin-revision-diff">
          {[["Title", left.title, right.title], ["Description", left.excerpt, right.excerpt], ["Category", left.categoryName, right.categoryName], ["Tags", left.tags.join(", "), right.tags.join(", ")], ["Word count", String(left.wordCount), String(right.wordCount)]].map(([label, oldValue, newValue]) => <div className="admin-revision-diff-row" key={label}><strong>{label}</strong><span>{oldValue || "—"}</span><span>{newValue || "—"}</span></div>)}
          <div className="admin-revision-content-diff"><div><strong>Version A content</strong><pre>{contentText(left.content).trim() || "Empty"}</pre></div><div><strong>Version B content</strong><pre>{contentText(right.content).trim() || "Empty"}</pre></div></div>
        </div>}
      </section>}
      {revisions.length ? <section className="admin-revision-list" aria-label="Saved article versions">{revisions.map((revision) => <article className="admin-panel admin-revision-card" key={revision.id}>
        <div className="admin-revision-icon"><History size={16} /></div>
        <div className="admin-revision-copy"><strong>{revision.title || "Untitled version"}</strong><span>{new Date(revision.createdAt).toLocaleString()} · {revision.wordCount} words · {revision.readingTime} min read</span><small>{revision.categoryName || "Uncategorized"}{revision.tags.length ? ` · ${revision.tags.join(", ")}` : ""}</small></div>
        <div className="admin-revision-actions"><button type="button" className="button button-outline button-small" onClick={() => { setRightId(revision.id); if (!leftId) setLeftId(revision.id); }}>Compare</button><button type="button" className="button button-outline button-small" disabled={busy} onClick={() => void restore(revision)}><RotateCcw size={13} /> Restore</button></div>
      </article>)}</section> : <div className="admin-empty"><strong>No revisions saved yet</strong><p>Meaningful changes and published versions will appear here.</p></div>}
    </div>
  );
}
