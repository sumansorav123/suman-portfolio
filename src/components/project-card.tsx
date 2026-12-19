import Link from "next/link";
import { ArrowUpRight, Database, Code2, Workflow } from "lucide-react";
import type { Project } from "@/data/projects";

export function ProjectCard({ project, compact = false }: { project: Project; compact?: boolean }) {
  const isPipeline = project.slug === "ecommerce-analytics-platform";
  return (
    <article className={`project-card${project.featured && !compact ? " flagship" : ""}`}>
      {isPipeline && (
        <div className="project-art" aria-label="Illustration of the analytics data pipeline">
          <div className="mini-pipeline" aria-hidden="true">
            <span>RAW<br />CSV</span><i /><span>BRONZE</span><i /><span>SILVER</span><i /><span>GOLD</span>
          </div>
        </div>
      )}
      {!isPipeline && <div className="project-art" aria-hidden="true"><div className="pipeline-icon">{project.slug === "signbridge" ? <Workflow size={25} /> : <Database size={25} />}</div></div>}
      <div className="project-card-top">
        <span className="section-kicker">{project.eyebrow}</span>
        <span className="tag">{project.status}</span>
      </div>
      <h3>{project.name}</h3>
      <p>{project.description}</p>
      {project.metrics && !compact && (
        <div className="project-metric-row">
          {project.metrics.slice(0, 3).map((metric) => <span key={metric.label}><strong>{metric.value}</strong> {metric.label}</span>)}
        </div>
      )}
      <div className="project-tags">{project.technologies.slice(0, compact ? 4 : 6).map((technology) => <span className="tag" key={technology}>{technology}</span>)}</div>
      <div className="project-card-bottom">
        <span className="subtle mono" style={{ fontSize: 9 }}>Updated {new Date(`${project.updatedAt}T12:00:00`).toLocaleDateString("en", { month: "short", year: "numeric", timeZone: "UTC" })}</span>
        <div style={{ display: "flex", gap: 14 }}>
          <a className="project-open" href={project.href} target="_blank" rel="noreferrer">Repository <Code2 size={13} /></a>
          <Link className="project-open" href={`/projects/${project.slug}`}>Case study <ArrowUpRight size={13} /></Link>
        </div>
      </div>
    </article>
  );
}
