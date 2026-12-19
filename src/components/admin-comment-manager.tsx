"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, MessageSquareReply, ShieldAlert, Trash2, X } from "lucide-react";
import { deleteComment, moderateComment, replyToComment } from "@/app/admin/comments/actions";

type CommentRecord = { id: string; name: string; email: string; body: string; status: string; createdAt: string; post: { title: string; slug: string } };

export function AdminCommentManager({ comments }: { comments: CommentRecord[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState("ALL");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const visible = filter === "ALL" ? comments : comments.filter((comment) => comment.status === filter);

  async function update(id: string, status: "APPROVED" | "REJECTED" | "SPAM") {
    setBusy(id);
    setError("");
    try { await moderateComment(id, status); router.refresh(); }
    catch (actionError) { setError(actionError instanceof Error ? actionError.message : "Could not update comment."); }
    finally { setBusy(""); }
  }

  async function reply(id: string) {
    const body = window.prompt("Write a public reply:");
    if (body === null) return;
    setBusy(id);
    try {
      const result = await replyToComment(id, body);
      if (!result.ok) setError(result.error);
      else router.refresh();
    } catch (actionError) { setError(actionError instanceof Error ? actionError.message : "Could not reply."); }
    finally { setBusy(""); }
  }

  async function remove(comment: CommentRecord) {
    if (!window.confirm(`Permanently delete this comment by ${comment.name}?`)) return;
    setBusy(comment.id);
    try {
      const result = await deleteComment(comment.id);
      if (!result.ok) setError(result.error);
      else router.refresh();
    } catch (actionError) { setError(actionError instanceof Error ? actionError.message : "Could not delete comment."); }
    finally { setBusy(""); }
  }

  return (
    <div className="admin-page">
      <div className="admin-filter-bar"><label className="admin-field-label" htmlFor="comment-status">Filter comments</label><select className="select-control" id="comment-status" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="ALL">All comments</option><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option><option value="SPAM">Spam</option></select><span className="subtle">{visible.length} comments</span></div>
      {error && <div className="admin-alert" role="alert">{error}</div>}
      <div className="admin-comment-list">{visible.map((comment) => <article className="admin-comment-card" key={comment.id}><div className="admin-comment-heading"><div><strong>{comment.name}</strong><span>{comment.email}</span></div><span className={`admin-status-pill ${comment.status.toLowerCase()}`}>{comment.status.toLowerCase()}</span></div><p>{comment.body}</p><div className="admin-comment-meta"><a href={`/blog/${comment.post.slug}`} target="_blank" rel="noreferrer">{comment.post.title}</a><time>{new Date(comment.createdAt).toLocaleString()}</time></div><div className="admin-comment-actions">{comment.status === "PENDING" && <button className="button button-outline button-small" disabled={busy === comment.id} onClick={() => void update(comment.id, "APPROVED")}><Check size={13} /> Approve</button>}{comment.status !== "REJECTED" && <button className="admin-icon-button" disabled={busy === comment.id} onClick={() => void update(comment.id, "REJECTED")} aria-label="Reject comment"><X size={14} /></button>}{comment.status !== "SPAM" && <button className="admin-icon-button" disabled={busy === comment.id} onClick={() => void update(comment.id, "SPAM")} aria-label="Mark as spam"><ShieldAlert size={14} /></button>}{comment.status === "APPROVED" && <button className="admin-icon-button" disabled={busy === comment.id} onClick={() => void reply(comment.id)} aria-label="Reply to comment"><MessageSquareReply size={14} /></button>}<button className="admin-icon-button danger" disabled={busy === comment.id} onClick={() => void remove(comment)} aria-label="Delete comment"><Trash2 size={14} /></button></div></article>)}</div>
      {!visible.length && <div className="admin-empty"><strong>No {filter === "ALL" ? "" : filter.toLowerCase()} comments</strong><p>New comments awaiting moderation will appear here.</p></div>}
    </div>
  );
}
