"use client";

import { Bookmark, Check, Copy, Share2 } from "lucide-react";
import { useMemo, useState, useSyncExternalStore } from "react";
import { bookmarkSnapshot, parseBookmarks, setBookmarked, subscribeToBookmarks } from "@/lib/bookmarks";

export function BlogInteractions({ slug, title }: { slug: string; title: string }) {
  const [notice, setNotice] = useState("");
  const snapshot = useSyncExternalStore(subscribeToBookmarks, bookmarkSnapshot, () => "[]");
  const saved = useMemo(() => parseBookmarks(snapshot).includes(slug), [snapshot, slug]);

  function toggleBookmark() {
    setBookmarked(slug, !saved);
    setNotice(saved ? "Bookmark removed" : "Article bookmarked on this device");
    window.setTimeout(() => setNotice(""), 2200);
  }

  async function share() {
    try {
      const url = window.location.href;
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setNotice("Article link copied");
      window.setTimeout(() => setNotice(""), 2200);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setNotice("Sharing is unavailable in this browser");
      window.setTimeout(() => setNotice(""), 2200);
    }
  }

  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
      <button className="button button-outline button-small" type="button" aria-pressed={saved} onClick={toggleBookmark}><Bookmark size={13} /> {saved ? "Saved" : "Bookmark"}</button>
      <button className="button button-outline button-small" type="button" onClick={() => void share()}><Share2 size={13} /> Share</button>
      {notice && <span className="subtle" role="status" style={{ fontSize: 10 }}>{notice}</span>}
    </div>
  );
}

export function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  return <button className="copy-code" type="button" onClick={async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setFailed(false); }
    catch { setFailed(true); }
    window.setTimeout(() => { setCopied(false); setFailed(false); }, 1800);
  }} aria-label={failed ? "Unable to copy code" : "Copy code"}>
    {failed ? "Copy unavailable" : copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
  </button>;
}

