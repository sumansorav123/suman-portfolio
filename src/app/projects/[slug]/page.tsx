import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Code2 } from "lucide-react";
import { notFound } from "next/navigation";
import { DataPipeline } from "@/components/data-pipeline";
import { projects, getProject } from "@/data/projects";
import { site } from "@/config/site";
import { RecentProjectTracker } from "@/components/recent-projects";
import { ProjectScreenshots } from "@/components/project-screenshots";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project not found" };
  return { title: project.name, description: project.description, alternates: { canonical: `/projects/${project.slug}` }, openGraph: { title: project.name, description: project.description } };
}

export default async function ProjectCaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.name,
    description: project.description,
    codeRepository: project.href,
    programmingLanguage: project.technologies,
    author: { "@type": "Person", name: site.name, url: site.siteUrl },
  };
  return (
    <div className="container page-shell">
      <RecentProjectTracker slug={project.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <Link className="text-link" href="/projects"><ArrowLeft size={14} /> All projects</Link>
      <header className="page-heading" style={{ marginTop: 30 }}>
        <span className="section-kicker">{project.eyebrow}</span>
        <h1>{project.name}</h1>
        <p>{project.longDescription}</p>
        <div className="project-tags">{project.technologies.map((technology) => <span className="tag" key={technology}>{technology}</span>)}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
          <a className="button" href={project.href} target="_blank" rel="noreferrer">View source <Code2 size={15} /></a>
          {project.relatedRepository && <a className="button button-outline" href={project.relatedRepository} target="_blank" rel="noreferrer">Earlier browser prototype <ArrowUpRight size={13} /></a>}
          <span className="tag" style={{ alignSelf: "center" }}>Status: {project.status}</span>
          <span className="tag" style={{ alignSelf: "center" }}>Repository update: {project.updatedAt}</span>
        </div>
      </header>
      {project.metrics && <section className="metrics-strip" style={{ border: "1px solid var(--border)", borderRadius: 9, overflow: "hidden", marginBottom: 32 }}><div className="metrics-grid">{project.metrics.map((metric) => <div className="metric" key={metric.label}><strong>{metric.value}</strong><span>{metric.label}</span></div>)}</div></section>}
      <DataPipeline project={project} />
      <ProjectScreenshots slug={project.slug} />
      <div className="two-column" style={{ marginTop: 18 }}>
        <section className="panel"><h2>What it demonstrates</h2><ul className="prose" style={{ margin: 0, paddingLeft: 19 }}>{project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul></section>
        <section className="panel"><h2>Scope and evidence</h2><ul className="prose" style={{ margin: 0, paddingLeft: 19 }}>{project.verifiedNotes.map((note) => <li key={note}>{note}</li>)}</ul></section>
      </div>
      {project.slug === "ecommerce-analytics-platform" && (
        <>
          <section style={{ marginTop: 46 }}>
            <div className="section-header"><div><span className="section-kicker">Case study</span><h2>From operational data to analytical views</h2></div></div>
            <div className="two-column">
              <article className="panel"><h3>Problem & objective</h3><p>The Olist dataset spans orders, customers, sellers, products, payments, reviews, and geography. The project is organized to move those distinct sources into a consistent structure that supports reliable business analysis.</p></article>
              <article className="panel"><h3>Dataset overview</h3><p>Nine source datasets cover customers, geolocation, orders, order items, payments, reviews, products, sellers, and product-category translations. The source dataset is the Brazilian E-Commerce Public Dataset by Olist.</p></article>
              <article className="panel"><h3>Ingestion & layers</h3><p>The Bronze loader reads CSV files in 25,000-row chunks and writes source columns to PostgreSQL. The Silver loader reads prepared CSVs into typed tables. SQL scripts define transformations and Gold-layer facts and dimensions.</p></article>
              <article className="panel"><h3>Data quality & modeling</h3><p>Validation is treated as part of the workflow, alongside duplicate checks, key validation, referential integrity, missing values, and date checks described in the repository documentation. The analytical model centers on sales facts and descriptive dimensions.</p></article>
              <article className="panel"><h3>Star schema</h3><p>The Gold DDL defines a sales fact at one row per order item, keyed by order and item. Dimensions cover customers, products, sellers, and dates, with the fact table holding sales, freight, order, and delivery measures.</p></article>
              <article className="panel"><h3>SQL analytics</h3><p>The export script defines monthly sales, product categories, customer segments, seller performance, delivery by state, and review distribution. Validate these queries against the active fact schema before describing the exported values as reproducible.</p></article>
              <article className="panel"><h3>Power BI reporting</h3><p>The public repository includes <code>olist_ecommerce_dashboard.pbix</code>. No preview image is present in the inspected repository listing, and the PBIX itself was not opened or validated here, so no dashboard screenshot or live demo is represented.</p><a className="text-link" style={{ marginTop: 10 }} href="https://github.com/sumansorav123/ecommerce-analytics-platform/blob/main/powerbi/olist_ecommerce_dashboard.pbix" target="_blank" rel="noreferrer">Open the Power BI file in GitHub <ArrowUpRight size={12} /></a></article>
              <article className="panel"><h3>Engineering challenges & decisions</h3><p>Large source files motivate chunked Bronze ingestion; preserving source columns as text avoids premature typing, while the Silver stage is intended for cleaned, typed data. The loaders guard against duplicate table creation and report row counts.</p></article>
              <article className="panel"><h3>Lessons & next improvements</h3><p>Keep source fidelity, data validation, and analytical grain explicit. The project documentation lists orchestration, incremental loads, stronger end-to-end verification, and completed dashboards as future work.</p></article>
            </div>
          </section>
          <section style={{ marginTop: 38 }}>
            <div className="section-header"><div><span className="section-kicker">Next steps</span><h2>What I’m improving next</h2></div></div>
            <div className="panel"><p>Automation, database loading reliability, incremental processing, stronger end-to-end testing, and completed Power BI reports are documented as future work. They are intentionally not presented as already delivered.</p><a className="text-link" href={project.href} target="_blank" rel="noreferrer">Read the repository documentation <ArrowUpRight size={13} /></a></div>
          </section>
        </>
      )}
      {project.slug !== "ecommerce-analytics-platform" && <section style={{ marginTop: 38 }}><div className="section-header"><div><span className="section-kicker">Project notes</span><h2>Implementation highlights</h2></div></div><div className="two-column">{project.highlights.map((item, index) => <article className="panel" key={item}><span className="section-kicker">0{index + 1}</span><p style={{ marginBottom: 0 }}>{item}</p></article>)}</div></section>}
      <div className="panel" style={{ marginTop: 35, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18, flexWrap: "wrap" }}><div><span className="section-kicker">Want to discuss this work?</span><p style={{ marginBottom: 0, color: "var(--muted)", fontSize: 12 }}>I’m glad to share more context about the decisions and tradeoffs.</p></div><Link className="button button-small" href="/contact">Get in touch <ArrowUpRight size={13} /></Link></div>
    </div>
  );
}
