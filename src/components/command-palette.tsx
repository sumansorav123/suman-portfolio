"use client";

import { ArrowRight, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

export type SearchItem = { title: string; detail: string; href: string; keywords?: string };

export function CommandPalette({ items }: { items: SearchItem[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items.slice(0, 7);
    return items.filter((item) => `${item.title} ${item.detail} ${item.keywords ?? ""}`.toLowerCase().includes(needle)).slice(0, 8);
  }, [items, query]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) setOpen(false);
        else {
          setQuery("");
          setActive(0);
          setOpen(true);
        }
      }
      if (event.key === "Escape") setOpen(false);
    };
    const onOpen = () => { setQuery(""); setActive(0); setOpen(true); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("portfolio:search", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("portfolio:search", onOpen);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  if (!open) return null;
  return (
    <div className="command-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) setOpen(false);
    }}>
      <section className="command-dialog" role="dialog" aria-modal="true" aria-label="Search this website">
        <div className="command-search">
          <Search size={19} aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => { setQuery(event.target.value); setActive(0); }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") { event.preventDefault(); setActive((index) => Math.min(index + 1, results.length - 1)); }
              if (event.key === "ArrowUp") { event.preventDefault(); setActive((index) => Math.max(index - 1, 0)); }
              if (event.key === "Enter" && results[active]) go(results[active].href);
            }}
            placeholder="Search projects, skills, articles…"
            aria-label="Search query"
          />
          <button className="icon-button" type="button" aria-label="Close search" onClick={() => setOpen(false)}><X size={17} /></button>
        </div>
        <p className="command-label">{query ? `${results.length} results` : "Quick links"}</p>
        <div className="command-results">
          {results.map((result, index) => (
            <button type="button" className={`command-result${index === active ? " selected" : ""}`} key={`${result.href}-${result.title}`} onMouseEnter={() => setActive(index)} onClick={() => go(result.href)}>
              <span><strong>{result.title}</strong><small>{result.detail}</small></span><ArrowRight size={15} />
            </button>
          ))}
          {results.length === 0 && <p className="empty-note">No matches found. Try a project name or technology.</p>}
        </div>
        <div className="command-hint"><span><kbd>↑</kbd><kbd>↓</kbd> to navigate</span><span><kbd>↵</kbd> to select</span><span><kbd>esc</kbd> to close</span></div>
      </section>
    </div>
  );
}
