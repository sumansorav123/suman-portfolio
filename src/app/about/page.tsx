import type { Metadata } from "next";
import { ArrowUpRight, Compass, Database, GraduationCap, Sparkles } from "lucide-react";
import Link from "next/link";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description: "About Suman Sorav, an M.Sc. Computer Science student focused on data engineering and analytics.",
};

export default function AboutPage() {
  return (
    <div className="container page-shell">
      <header className="page-heading"><span className="section-kicker">About me</span><h1>Beyond the code</h1><p>I’m Suman Sorav, an M.Sc. Computer Science student building toward a career in data engineering, with a second focus on analytics.</p></header>
      <div className="two-column">
        <div className="prose">
          <h2>Making data useful</h2>
          <p>I work with Python, SQL, and PostgreSQL to clean, transform, validate, and model data. My current portfolio centerpiece is an E-Commerce Analytics Platform using the Brazilian Olist dataset, where I’m bringing together source ingestion, layered data preparation, dimensional modeling, and business reporting.</p>
          <p>I’m interested in the craft behind reliable analytics: understanding where data comes from, making its quality visible, and building a structure that makes the next question easier to answer.</p>
          <h2>How I like to work</h2>
          <p>I value clear assumptions, reproducible workflows, honest reporting, and small validation checks at every stage. I prefer systems that make it easy to understand what changed and why, over pipelines that only work when everything goes right.</p>
          <h2>Where I’m heading</h2>
          <p>I’m developing my foundation in data engineering and analytics while learning about distributed processing and orchestration. I’m open to internship opportunities where I can contribute, learn from experienced teams, and grow through real engineering work.</p>
          <div style={{ marginTop: 25 }}><Link className="text-link" href="/contact">Let’s connect <ArrowUpRight size={14} /></Link></div>
        </div>
        <div style={{ display: "grid", gap: 13, alignContent: "start" }}>
          <article className="panel"><div className="pipeline-icon"><GraduationCap size={19} /></div><h2 style={{ marginTop: 16 }}>Education</h2><p style={{ marginBottom: 4 }}><strong style={{ color: "var(--text)" }}>{site.education.degree}</strong></p><p style={{ marginTop: 0 }}>Institution and dates weren’t available in the workspace; omitted rather than guessed.</p></article>
          <article className="panel"><div className="pipeline-icon"><Database size={19} /></div><h2 style={{ marginTop: 16 }}>Engineering interests</h2><p>Data pipelines, data quality, dimensional models, database design, analytical reporting, and dependable data systems.</p></article>
          <article className="panel"><div className="pipeline-icon"><Compass size={19} /></div><h2 style={{ marginTop: 16 }}>Current direction</h2><p>Strengthening the fundamentals with practical Python and SQL projects while exploring distributed data processing and workflow tools.</p></article>
          <article className="panel"><div className="pipeline-icon"><Sparkles size={19} /></div><h2 style={{ marginTop: 16 }}>Beyond data</h2><p>My public projects also include an accessibility-focused classroom prototype and a website monitoring application.</p></article>
        </div>
      </div>
    </div>
  );
}
