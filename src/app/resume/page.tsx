import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ResumeViewer } from "@/components/resume-viewer";
import { site } from "@/config/site";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/skills";

export const metadata: Metadata = {
  title: "Resume",
  description: "Recruiter-friendly resume summary for Suman Sorav, M.Sc. Computer Science student focused on data engineering.",
};

export default function ResumePage() {
  return (
    <div className="container page-shell">
      <header className="page-heading"><span className="section-kicker">Resume</span><h1>Experience through projects</h1><p>Explore my technical skills, education and selected projects. Use Print to save a PDF copy.</p></header>
      <ResumeViewer>
        <article className="resume-sheet">
          <header className="resume-header"><h1>{site.name}</h1><p>{site.role} · {site.secondaryRole}</p><div className="resume-contact"><a href={`mailto:${site.email}`}>{site.email}</a><span>{site.location}</span><a href={site.github} target="_blank" rel="noreferrer">GitHub</a><a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></div></header>
          <section className="resume-section"><h2>Professional summary</h2><p>{site.summary} Hands-on project work includes Python, SQL, PostgreSQL, data cleaning, transformation, data quality validation, dimensional modeling, and analytical reporting.</p></section>
          <section className="resume-section"><h2>Technical toolkit</h2>{skillGroups.map((group) => <p key={group.name}><strong style={{ color: "var(--text)" }}>{group.name}: </strong>{group.skills.join(", ")}</p>)}</section>
          <section className="resume-section"><h2>Education</h2><div className="timeline"><span className="timeline-mark" /><div><h3>{site.education.degree}</h3><p></p></div></div></section>
          <section className="resume-section"><h2>Selected projects</h2>{projects.map((project) => <div key={project.slug} style={{ marginBottom: 15 }}><h3 style={{ margin: "0 0 3px", fontSize: 14 }}>{project.name}</h3><p style={{ margin: 0 }}>{project.description}</p><p style={{ margin: "2px 0" }}>Technologies: {project.technologies.join(", ")}</p><a className="text-link" href={project.href} target="_blank" rel="noreferrer">{project.href} <ArrowUpRight size={11} /></a></div>)}</section>
          <section className="resume-section"><h2>Professional interests</h2><p>Data engineering, analytics, data quality, reliable pipelines, database design, and AI-driven data applications.</p></section>
          <section className="resume-section"><h2>Certifications</h2><p>No verified certifications were available to list.</p></section>
        </article>
      </ResumeViewer>
      <p className="subtle" style={{ maxWidth: 850, margin: "15px auto 0", fontSize: 10 }}>Use the print control and choose “Save as PDF” for a print-optimized copy. <Link className="text-link" href="/contact">Request a resume file <ArrowUpRight size={11} /></Link></p>
    </div>
  );
}
