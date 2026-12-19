"use client";

import { useEffect, useState } from "react";
import { ProjectCard } from "@/components/project-card";
import type { Project } from "@/data/projects";

const STORAGE_KEY = "portfolio-recent-projects";

export function RecentProjectTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as string[];
    const next = [slug, ...saved.filter((item) => item !== slug)].slice(0, 5);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("portfolio:recent"));
  }, [slug]);
  return null;
}

export function RecentProjects({ projects }: { projects: Project[] }) {
  const [recent, setRecent] = useState<Project[]>([]);
  useEffect(() => {
    const update = () => {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as string[];
      setRecent(saved.map((slug) => projects.find((project) => project.slug === slug)).filter((project): project is Project => Boolean(project)).slice(0, 2));
    };
    update();
    window.addEventListener("portfolio:recent", update);
    window.addEventListener("storage", update);
    return () => { window.removeEventListener("portfolio:recent", update); window.removeEventListener("storage", update); };
  }, [projects]);
  if (!recent.length) return null;
  return <section className="section" style={{ paddingTop: 0 }}><div className="container"><div className="section-header"><div><span className="section-kicker">Your recent visits</span><h2>Pick up where you left off</h2></div><p>Saved only in this browser.</p></div><div className="project-list">{recent.map((project) => <ProjectCard key={project.slug} project={project} compact />)}</div></div></section>;
}
