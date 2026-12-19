"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

export function BlogNewsletter({ notice = "" }: { notice?: string }) {
  const [message, setMessage] = useState(notice);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/blog/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Subscription could not be started.");
      setMessage(result.message);
      form.reset();
    } catch (subscribeError) {
      setError(subscribeError instanceof Error ? subscribeError.message : "Subscription could not be started.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="blog-newsletter">
      <div><span className="section-kicker">Occasional notes</span><h2>Thoughtful engineering, in your inbox.</h2><p>Subscribe to the journal. You’ll receive a confirmation email before joining.</p></div>
      <form onSubmit={(event) => void submit(event)}><label className="visually-hidden" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" /><label className="blog-comment-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label><button className="button button-small" type="submit" disabled={busy}>{busy ? "Sending…" : "Subscribe"} <ArrowRight size={14} /></button>{message && <span className="blog-newsletter-success" role="status"><Check size={14} />{message}</span>}{error && <span className="blog-newsletter-error" role="alert">{error}</span>}</form>
    </section>
  );
}
