import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Code2, BriefcaseBusiness, Mail } from "lucide-react";
import { site } from "@/config/site";
import { projects } from "@/data/projects";
import { skillGroups, learningTopics } from "@/data/skills";
import { GitHubDashboard } from "@/components/github-dashboard";
import type { BlogPost } from "@/lib/blog";
import { RecentProjects } from "@/components/recent-projects";
import { Reveal } from "@/components/reveal";
import { PipelineVisualization } from "@/components/pipeline-visualization";
import { FeaturedProjects } from "@/components/featured-projects";

const impact = [
  ["1M+", "Raw geolocation records"],
  ["112,650", "Fact table records"],
  ["98,666", "Distinct fact-table orders"],
  ["74", "Quality checks passed"],
  ["9", "Source datasets"],
  ["6", "Analytics exports"],
];

export function HomeContent({ posts }: { posts: BlogPost[] }) {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy-column">
            <span className="availability"><i className="status-dot" />{site.availability}</span>
            <p className="eyebrow hero-intro">Hello, I’m Suman Sorav <span>·</span> M.Sc. Computer Science</p>
            <h1>Building reliable<br /><span>data systems.</span></h1>
            <p className="hero-copy">I turn raw data into structured, trustworthy insights with Python, SQL, and careful validation. Interested in the engineering behind dependable pipelines and useful analytics.</p>
            <div className="hero-actions">
              <Link className="button" href="/projects">Explore my work <ArrowRight size={16} /></Link>
              <Link className="button button-outline" href="/resume">View resume <ArrowUpRight size={15} /></Link>
            </div>
            <div className="hero-socials">
              <a href={site.github} target="_blank" rel="noreferrer"><Code2 size={15} /> GitHub</a>
              <a href={site.linkedin} target="_blank" rel="noreferrer"><BriefcaseBusiness size={15} /> LinkedIn</a>
              <a href={`mailto:${site.email}`}><Mail size={15} /> Email</a>
            </div>
            <a className="scroll-cue" href="#selected-work"><span /> Scroll to explore <ArrowDown size={12} /></a>
          </div>
          <PipelineVisualization />
        </div>
      </section>

      <section className="metrics-strip" aria-labelledby="impact-title">
        <div className="container">
          <div className="eyebrow" id="impact-title" style={{ paddingTop: 17 }}>E-commerce analytics platform · project figures</div>
          <div className="metrics-grid">{impact.map(([value, label], index) => <Reveal className="metric" key={label} delay={index * 0.035}><strong>{value}</strong><span>{label}</span></Reveal>)}</div>
          <p className="metric-note">Project metrics supplied in the project brief; project repository describes the work as in development.</p>
        </div>
      </section>

      <FeaturedProjects projects={projects} />

      <section className="section" style={{ paddingTop: 20 }}>
        <div className="container">
          <div className="section-header"><div><span className="section-kicker">What I work with</span><h2>Tools for thoughtful data work</h2></div><Link className="text-link" href="/skills">View all skills <ArrowRight size={15} /></Link></div>
          <div className="skill-groups">{skillGroups.slice(0, 4).map((group) => <article className="skill-group" key={group.name}><h2>{group.name}</h2><p>{group.summary}</p><div className="skill-chips">{group.skills.slice(0, 5).map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div></article>)}</div>
          <div className="panel" style={{ marginTop: 14, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 9 }}><span className="section-kicker" style={{ marginRight: 7 }}>Learning next</span>{learningTopics.map((topic) => <span className="tag" key={topic}>{topic}</span>)}</div>
        </div>
      </section>

      <RecentProjects projects={projects} />

      <section className="section">
        <div className="container">
          <div className="section-header"><div><span className="section-kicker">Building in public</span><h2>GitHub, live from the source</h2></div><p>Public profile and repository details from GitHub’s REST API, cached and shown only when available.</p></div>
          <GitHubDashboard />
        </div>
      </section>

      <section className="section" style={{ paddingTop: 10 }}>
        <div className="container">
          <div className="section-header"><div><span className="section-kicker">Engineering journal</span><h2>Notes from the journey</h2></div><Link className="text-link" href="/blog">Visit the blog <ArrowRight size={15} /></Link></div>
          {posts.length > 0 ? <div className="article-grid">{posts.slice(0, 3).map((post) => <Link className="article-card" href={`/blog/${post.slug}`} key={post.slug}><span className="section-kicker">{post.category}</span><h3>{post.title}</h3><p>{post.description}</p><div className="article-meta"><span>{post.readingTime} min read</span><span>{post.date}</span></div></Link>)}</div> : <div className="blog-empty"><strong>Drafts are in progress.</strong><p style={{ marginBottom: 0 }}>Articles will appear here after review and publication. Draft articles stay private until reviewed.</p></div>}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container"><div className="panel" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 22, padding: "30px" }}><div><span className="section-kicker">Have something in mind?</span><h2 style={{ margin: "8px 0 5px", fontSize: 27, letterSpacing: "-.05em" }}>Let’s build something meaningful.</h2><p style={{ margin: 0, color: "var(--muted)", fontSize: 13 }}>Open to internship opportunities, thoughtful collaborations, and technical conversations.</p></div><Link className="button" href="/contact">Start a conversation <ArrowUpRight size={15} /></Link></div></div>
      </section>
    </>
  );
}
