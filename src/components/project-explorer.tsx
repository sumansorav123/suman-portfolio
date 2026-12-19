"use client";

import { useMemo, useState } from "react";
import { List, Search, X } from "lucide-react";
import { ProjectCard } from "@/components/project-card";
import type { Project } from "@/data/projects";

type Filters = { query?: string; category?: string; technology?: string; sort?: string; view?: string };

export function ProjectExplorer({ projects, initialFilters }: { projects: Project[]; initialFilters: Filters }) {
  const [query, setQuery] = useState(initialFilters.query ?? "");
  const [category, setCategory] = useState(initialFilters.category ?? "All");
  const [technology, setTechnology] = useState(initialFilters.technology ?? "All");
  const [sort, setSort] = useState(initialFilters.sort ?? "featured");
  const [view, setView] = useState(initialFilters.view === "list" ? "list" : "grid");
  const categories = ["All", ...new Set(projects.map((project) => project.category))];
  const technologies = ["All", ...new Set(projects.flatMap((project) => project.technologies))].sort();
  const results = useMemo(() => {
    const needle = query.toLowerCase().trim();
    return projects.filter((project) => {
      const matchesText = !needle || `${project.name} ${project.description} ${project.category} ${project.technologies.join(" ")}`.toLowerCase().includes(needle);
      return matchesText && (category === "All" || project.category === category) && (technology === "All" || project.technologies.includes(technology));
    }).sort((a, b) => sort === "recent" ? b.updatedAt.localeCompare(a.updatedAt) : Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.updatedAt.localeCompare(a.updatedAt));
  }, [projects, query, category, technology, sort]);

  function updateUrl(next: Partial<{ query: string; category: string; technology: string; sort: string; view: string }>) {
    const state = { query, category, technology, sort, view, ...next };
    const params = new URLSearchParams();
    if (state.query) params.set("q", state.query);
    if (state.category !== "All") params.set("category", state.category);
    if (state.technology !== "All") params.set("technology", state.technology);
    if (state.sort !== "featured") params.set("sort", state.sort);
    if (state.view !== "grid") params.set("view", state.view);
    window.history.replaceState(null, "", `/projects${params.size ? `?${params}` : ""}`);
  }

  function clearFilters() {
    setQuery(""); setCategory("All"); setTechnology("All"); setSort("featured"); setView("grid");
    window.history.replaceState(null, "", "/projects");
  }

  return (
    <>
      <div className="project-search-bar">
        <label style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <Search size={15} style={{ position: "absolute", left: 12, color: "var(--subtle)" }} aria-hidden="true" />
          <input className="input-control" style={{ paddingLeft: 35 }} value={query} onChange={(event) => { setQuery(event.target.value); updateUrl({ query: event.target.value }); }} placeholder="Search projects or technologies" aria-label="Search projects or technologies" />
        </label>
        <select className="select-control" value={category} onChange={(event) => { setCategory(event.target.value); updateUrl({ category: event.target.value }); }} aria-label="Filter by category">
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select className="select-control" value={technology} onChange={(event) => { setTechnology(event.target.value); updateUrl({ technology: event.target.value }); }} aria-label="Filter by technology">
          {technologies.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select className="select-control" value={sort} onChange={(event) => { setSort(event.target.value); updateUrl({ sort: event.target.value }); }} aria-label="Sort projects">
          <option value="featured">Featured first</option><option value="recent">Recently updated</option>
        </select>
        <div className="view-toggle" aria-label="Project display mode">
          <button type="button" className={view === "grid" ? "selected" : ""} aria-pressed={view === "grid"} onClick={() => { setView("grid"); updateUrl({ view: "grid" }); }}>Grid</button>
          <button type="button" className={view === "list" ? "selected" : ""} aria-pressed={view === "list"} onClick={() => { setView("list"); updateUrl({ view: "list" }); }}><List size={13} /> List</button>
        </div>
      </div>
      <div className="filter-row">
        {categories.map((item) => <button key={item} type="button" className={`filter-chip${category === item ? " selected" : ""}`} onClick={() => { setCategory(item); updateUrl({ category: item }); }}>{item}</button>)}
        {(query || category !== "All" || technology !== "All") && <button className="filter-chip" type="button" onClick={clearFilters}><X size={12} /> Clear filters</button>}
        <span className="subtle" style={{ marginLeft: "auto", fontSize: 11 }}>{results.length} {results.length === 1 ? "project" : "projects"}</span>
      </div>
      {results.length ? <div className={`project-list${view === "list" ? " is-list" : ""}`}>{results.map((project) => <ProjectCard key={project.slug} project={project} compact />)}</div> : <div className="blog-empty"><strong>No projects match these filters.</strong><p style={{ marginBottom: 8 }}>Try a broader technology or clear the current filters.</p><button className="text-link" type="button" onClick={clearFilters}>Clear filters <X size={13} /></button></div>}
    </>
  );
}
