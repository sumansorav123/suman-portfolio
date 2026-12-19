"use client";

import { useState } from "react";

export function BlogUnsubscribeForm({ token }: { token: string }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function unsubscribe() {
    setBusy(true);
    try {
      const response = await fetch("/api/blog/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const result = await response.json();
      setMessage(response.ok ? result.message : result.error ?? "Could not unsubscribe.");
    } catch {
      setMessage("Could not unsubscribe right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return <div><button className="button button-outline" disabled={busy || !/^[a-f0-9]{64}$/.test(token)} onClick={() => void unsubscribe()}>{busy ? "Updating…" : "Unsubscribe"}</button>{message && <p role="status">{message}</p>}</div>;
}
