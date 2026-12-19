"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, FilePenLine, MoreHorizontal, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import { changeArticleStatus, permanentlyDeleteArticle, publishArticle } from "@/app/admin/blog/actions";

export function AdminPostActions({ id, title, slug, status }: { id: string; title: string; slug: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setMessage("");
    try {
      await action();
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The action failed.");
    } finally {
      setBusy(false);
    }
  }

  async function trash() {
    if (!window.confirm(`Move “${title || "Untitled article"}” to trash? You can restore it later.`)) return;
    await run(() => changeArticleStatus(id, "trash"));
  }

  async function removeForever() {
    const confirmation = window.prompt(`Permanently delete this article. Type its title exactly to confirm:\n\n${title}`);
    if (confirmation === null) return;
    await run(() => permanentlyDeleteArticle(id, confirmation));
  }

  return (
    <div className="admin-row-actions">
      {status !== "TRASHED" && <Link className="admin-icon-button" href={`/admin/blog/${id}/edit`} title="Edit article" aria-label="Edit article"><FilePenLine size={15} /></Link>}
      {status === "PUBLISHED" && <Link className="admin-icon-button" href={`/blog/${slug}`} target="_blank" rel="noreferrer" title="View published article" aria-label="View published article"><Eye size={15} /></Link>}
      {status === "DRAFT" && <button className="admin-icon-button" type="button" disabled={busy} onClick={() => void run(() => publishArticle(id))} title="Publish article" aria-label="Publish article"><Send size={15} /></button>}
      {status === "PUBLISHED" && <button className="admin-icon-button" type="button" disabled={busy} onClick={() => void run(() => changeArticleStatus(id, "unpublish"))} title="Unpublish article" aria-label="Unpublish article"><MoreHorizontal size={15} /></button>}
      {status === "TRASHED" ? <>
        <button className="admin-icon-button" type="button" disabled={busy} onClick={() => void run(() => changeArticleStatus(id, "restore"))} title="Restore article" aria-label="Restore article">↶</button>
        <button className="admin-icon-button danger" type="button" disabled={busy} onClick={() => void removeForever()} title="Delete permanently" aria-label="Delete permanently"><Trash2 size={15} /></button>
      </> : <button className="admin-icon-button danger" type="button" disabled={busy} onClick={() => void trash()} title="Move to trash" aria-label="Move to trash"><Trash2 size={15} /></button>}
      {message && <span className="admin-action-error" role="status">{message}</span>}
    </div>
  );
}
