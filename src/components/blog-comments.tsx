"use client";

import { useEffect, useState } from "react";

type CommentItem = { id: string; name: string; body: string; createdAt: string; replies?: CommentItem[] };

export function BlogComments({ slug }: { slug: string }) {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void fetch(`/api/blog/${encodeURIComponent(slug)}/comments`, { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (active && response.ok) setComments(result.comments);
      })
      .catch(() => { if (active) setMessage("Comments could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/blog/${encodeURIComponent(slug)}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Comment could not be submitted.");
      form.reset();
      setMessage(result.message ?? "Thanks. Your comment has been received.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Comment could not be submitted.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="blog-comments">
      <header><span className="section-kicker">Discussion</span><h2>Comments</h2><p>Comments are reviewed before they appear publicly. Your email address is never shown.</p></header>
      <form className="blog-comment-form" onSubmit={(event) => void submit(event)}>
        <div className="blog-comment-fields"><label>Name<input name="name" required maxLength={80} autoComplete="name" /></label><label>Email<input name="email" type="email" required maxLength={254} autoComplete="email" /></label></div>
        <label>Comment<textarea name="body" required minLength={5} maxLength={5000} rows={5} /></label>
        <label className="blog-comment-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        <div className="blog-comment-submit"><button className="button button-small" type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit for review"}</button>{message && <span role="status">{message}</span>}</div>
      </form>
      {loading ? <p className="subtle">Loading comments…</p> : comments.length ? <div className="blog-comment-list">{comments.map((comment) => <article className="blog-comment" key={comment.id}><div><strong>{comment.name}</strong><time dateTime={comment.createdAt}>{new Date(comment.createdAt).toLocaleDateString()}</time></div><p>{comment.body}</p>{comment.replies?.map((reply) => <div className="blog-comment-reply" key={reply.id}><strong>{reply.name}</strong><p>{reply.body}</p></div>)}</article>)}</div> : <p className="blog-comment-empty">No approved comments yet. Start the conversation.</p>}
    </section>
  );
}
