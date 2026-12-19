"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { BlogPost } from "@/lib/blog";
import { bookmarkSnapshot, parseBookmarks, subscribeToBookmarks } from "@/lib/bookmarks";

export function BlogBrowser({ posts }: { posts: BlogPost[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [tag, setTag] = useState("All");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [savedOnly, setSavedOnly] = useState(false);
  const snapshot = useSyncExternalStore(subscribeToBookmarks, bookmarkSnapshot, () => "[]");
  const saved = useMemo(() => parseBookmarks(snapshot), [snapshot]);
  const categories = ["All", ...new Set(posts.map((post) => post.category))];
  const tags = ["All", ...new Set(posts.flatMap((post) => post.tags))];
  const results = useMemo(() => posts.filter((post) => {
    const term = query.toLowerCase().trim();
    return (category === "All" || post.category === category) &&
      (tag === "All" || post.tags.includes(tag)) &&
      (!savedOnly || saved.includes(post.slug)) &&
      (!term || `${post.title} ${post.description} ${post.tags.join(" ")}`.toLowerCase().includes(term));
  }).sort((a, b) => sort === "oldest" ? a.date.localeCompare(b.date) : sort === "featured" ? Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.date.localeCompare(a.date) : b.date.localeCompare(a.date)), [category, posts, query, saved, savedOnly, sort, tag]);
  const pageSize = 6;
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize));
  const visible = results.slice((page - 1) * pageSize, page * pageSize);
  return (
    <>
      <div className="project-search-bar">
        <label style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <Search size={15} style={{ position: "absolute", left: 12, color: "var(--subtle)" }} aria-hidden="true" />
          <input className="input-control" style={{ paddingLeft: 35 }} value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Search articles and tags" aria-label="Search blog articles" />
        </label>
        <select className="select-control" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} aria-label="Filter articles by category">{categories.map((item) => <option key={item}>{item}</option>)}</select>
        <select className="select-control" value={tag} onChange={(event) => { setTag(event.target.value); setPage(1); }} aria-label="Filter articles by tag">{tags.map((item) => <option key={item}>{item}</option>)}</select>
        <select className="select-control" value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} aria-label="Sort articles"><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="featured">Featured first</option></select>
        <button className={`filter-chip${savedOnly ? " selected" : ""}`} type="button" aria-pressed={savedOnly} onClick={() => { setSavedOnly((value) => !value); setPage(1); }}>Saved ({saved.length})</button>
        <span className="subtle" style={{ alignSelf: "center", fontSize: 11 }}>{results.length} {results.length === 1 ? "article" : "articles"}</span>
      </div>
      {visible.length ? (
        <div className="article-grid">
          {visible.map((post) => (
            <Link className="article-card" href={`/blog/${post.slug}`} key={post.slug}>
              {post.coverImage && <div className="article-card-image"><Image src={post.coverImage} alt={post.coverImageAlt || ""} fill sizes="(max-width: 700px) 100vw, 33vw" /></div>}
              <div className="article-card-labels"><span className="section-kicker">{post.category}</span>{post.featured && <span className="article-featured-label">Featured</span>}</div>
              <h3>{post.title}</h3><p>{post.description}</p>
              <div className="article-meta"><span>{post.date}</span><span>{post.readingTime} min read</span></div>
              <div className="project-tags">{post.tags.map((item) => <span className="tag" key={item}>{item}</span>)}</div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="blog-empty">
          <strong>{posts.length ? "No articles match your search." : "No articles published yet."}</strong>
          <p style={{ marginBottom: 0 }}>{posts.length ? "Try another search or category." : "Articles will appear here after publication. Drafts remain private."}</p>
        </div>
      )}
      {pageCount > 1 && (
        <nav className="blog-pagination" aria-label="Blog pages">
          <button className="button button-outline button-small" type="button" disabled={page === 1} onClick={() => setPage((current) => current - 1)}><ArrowLeft size={13} /> Previous</button>
          <span>Page {page} of {pageCount}</span>
          <button className="button button-outline button-small" type="button" disabled={page === pageCount} onClick={() => setPage((current) => current + 1)}>Next <ArrowRight size={13} /></button>
        </nav>
      )}
    </>
  );
}
