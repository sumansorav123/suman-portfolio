"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BarChart3,
  Braces,
  Check,
  Code2,
  Database,
  FileSpreadsheet,
  Layers3,
  Pause,
  Play,
  Radio,
  Server,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import type { Project } from "@/data/projects";

const stages = [
  { name: "CSV sources", detail: "Nine source CSV datasets enter the pipeline.", icon: FileSpreadsheet, tone: "source" },
  { name: "Python ETL", detail: "Python and Pandas load and prepare source data.", icon: Braces, tone: "etl" },
  { name: "Bronze", detail: "Source-shaped records are stored in the Bronze layer.", icon: Database, tone: "bronze" },
  { name: "Silver", detail: "Cleaned, typed records move through data quality checks.", icon: ShieldCheck, tone: "silver" },
  { name: "Gold", detail: "SQL models organize facts and dimensions for analysis.", icon: Layers3, tone: "gold" },
  { name: "Power BI", detail: "Prepared analytical data supports reporting and exploration.", icon: BarChart3, tone: "analytics" },
];

const technologyIcons: Record<string, typeof Code2> = {
  Python: Braces,
  Pandas: FileSpreadsheet,
  SQL: Code2,
  PostgreSQL: Database,
  Neon: Database,
  "Power BI": BarChart3,
  React: Code2,
  JavaScript: Braces,
  "Node.js": Server,
  Express: Server,
  Vite: Code2,
  FastAPI: Radio,
};

function usePreviewVisibility<T extends HTMLElement>(ref: React.RefObject<T | null>) {
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "100px" });
    const updateVisibility = () => setPageVisible(document.visibilityState === "visible");
    observer.observe(element);
    document.addEventListener("visibilitychange", updateVisibility);
    updateVisibility();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, [ref]);

  return inView && pageVisible;
}

function useSystemReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  return reducedMotion;
}

function TechnologyBadges({ technologies, className = "" }: { technologies: string[]; className?: string }) {
  return (
    <ul className={`showcase-tech-list ${className}`} aria-label="Technologies">
      {technologies.map((technology) => {
        const Icon = technologyIcons[technology] ?? Code2;
        return <li className="showcase-tech" key={technology}><Icon size={14} aria-hidden="true" /><span>{technology}</span></li>;
      })}
    </ul>
  );
}

function ProjectActions({ project }: { project: Project }) {
  return (
    <div className="showcase-actions">
      <Link className="showcase-action showcase-action-primary" href={`/projects/${project.slug}`}>
        View case study <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
      <a className="showcase-action showcase-action-secondary" href={project.href} target="_blank" rel="noreferrer">
        GitHub repository <ArrowRight size={15} aria-hidden="true" />
      </a>
    </div>
  );
}

function ProjectMetrics({ project }: { project: Project }) {
  const metrics = [
    { value: "1M+", target: 1_000_163, label: "Raw geolocation records" },
    { value: "112K+", target: 112_650, label: "Fact table records" },
    { value: "74", target: 74, label: "Data quality checks passed" },
  ];

  return (
    <div className="showcase-metrics" aria-label="Project metrics">
      {metrics.map((metric, index) => (
        <div className="showcase-metric" key={metric.label} title={project.metrics?.find((item) => item.label.includes(index === 0 ? "geolocation" : index === 1 ? "Fact table" : "checks passed"))?.value}>
          <AnimatedMetric target={metric.target} fallback={metric.value} />
          <span>{metric.label}</span>
        </div>
      ))}
    </div>
  );
}

function AnimatedMetric({ target, fallback }: { target: number; fallback: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduceMotion = useReducedMotion();
  const count = useMotionValue(0);
  const displayedValue = useTransform(count, (value) => {
    if (target > 1_000_000) return value >= 1_000_000 ? "1M+" : `${(value / 1_000_000).toFixed(1)}M+`;
    if (target > 1_000) return value >= target ? "112K+" : `${Math.floor(value / 1_000)}K+`;
    return Math.min(target, Math.floor(value)).toString();
  });

  useEffect(() => {
    if (!inView) return;
    const animation = animate(count, target, { duration: reduceMotion ? 0 : 1.2, ease: [0.22, 1, 0.36, 1] });
    return () => animation.stop();
  }, [count, inView, reduceMotion, target]);

  return <motion.strong ref={ref} aria-label={fallback}>{displayedValue}</motion.strong>;
}

function DataPipelinePreview({ project }: { project: Project }) {
  const previewRef = useRef<HTMLDivElement>(null);
  const inView = usePreviewVisibility(previewRef);
  const [activeStage, setActiveStage] = useState(0);
  const [playing, setPlaying] = useState(true);
  const reduceMotion = useSystemReducedMotion();
  const animateFlow = playing && inView && !reduceMotion;

  return (
    <div
      ref={previewRef}
      className={`showcase-preview showcase-pipeline-preview${animateFlow ? " is-flowing" : ""}`}
      aria-label="Interactive illustration of the E-Commerce Analytics Platform data pipeline"
    >
      <div className="showcase-preview-top">
        <div className="preview-window-controls" aria-hidden="true"><i /><i /><i /></div>
        <span>OLIST ANALYTICS · PIPELINE OVERVIEW</span>
        <button className="preview-play" type="button" disabled={reduceMotion} aria-label={reduceMotion ? "Animation disabled by reduced-motion preference" : playing ? "Pause data flow animation" : "Play data flow animation"} aria-pressed={playing} onClick={() => setPlaying((state) => !state)}>
          {playing && !reduceMotion ? <Pause size={13} /> : <Play size={13} />}
          <span>{reduceMotion ? "Static" : playing ? "Pause" : "Play"}</span>
        </button>
      </div>

      <div className="pipeline-canvas">
        <svg className="pipeline-svg" viewBox="0 0 720 380" role="group" aria-label="Select a data pipeline stage to learn more">
          <defs>
            <pattern id="project-grid-pattern" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="1" />
            </pattern>
            <linearGradient id="project-path-gradient" x1="0" x2="1">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="48%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
            <filter id="project-path-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <rect width="720" height="380" fill="url(#project-grid-pattern)" />
          <path className="pipeline-path-glow" d="M92 177H628" stroke="url(#project-path-gradient)" strokeWidth="2" filter="url(#project-path-glow)" />
          <path className="pipeline-path" d="M92 177H628" stroke="url(#project-path-gradient)" strokeWidth="1.5" />
          <path className="pipeline-path-dash" d="M92 177H628" stroke="#dbeafe" strokeWidth="2" strokeDasharray="3 15" />
          {stages.map((stage, index) => {
            const x = 70 + index * 116;
            const Icon = stage.icon;
            return (
              <g
                key={stage.name}
                className={`pipeline-svg-node pipeline-tone-${stage.tone}${activeStage === index ? " is-selected" : ""}`}
                role="button"
                tabIndex={0}
                aria-label={`${stage.name}: ${stage.detail}`}
                aria-pressed={activeStage === index}
                onClick={() => setActiveStage(index)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setActiveStage(index);
                  }
                }}
              >
                <title>{`${stage.name}: ${stage.detail}`}</title>
                <rect className="pipeline-node-card" x={x - 41} y="133" width="82" height="88" rx="14" />
                <circle className="pipeline-node-halo" cx={x} cy="165" r="20" />
                <Icon className="pipeline-stage-icon" x={x - 10} y={155} width={20} height={20} aria-hidden="true" />
                <text className="pipeline-node-label" x={x} y="197" textAnchor="middle">{stage.name}</text>
                <text className="pipeline-node-index" x={x} y="211" textAnchor="middle">{String(index + 1).padStart(2, "0")}</text>
              </g>
            );
          })}
          {animateFlow && <>
            <circle className="pipeline-packet pipeline-packet-one" r="4" cy="177"><animateMotion dur="5s" repeatCount="indefinite" path="M92 177H628" /></circle>
            <circle className="pipeline-packet pipeline-packet-two" r="3" cy="177"><animateMotion dur="5s" begin="1.7s" repeatCount="indefinite" path="M92 177H628" /></circle>
          </>}
        </svg>
        <div className="pipeline-mobile-stages" role="group" aria-label="Select a data pipeline stage">
          {stages.map((stage, index) => {
            const Icon = stage.icon;
            return (
              <div className="pipeline-mobile-step" key={stage.name}>
                <button type="button" className={`pipeline-mobile-node${activeStage === index ? " is-selected" : ""}`} aria-pressed={activeStage === index} aria-label={`${stage.name}: ${stage.detail}`} onClick={() => setActiveStage(index)}>
                  <span className={`pipeline-mobile-icon pipeline-tone-${stage.tone}`}><Icon size={16} aria-hidden="true" /></span>
                  <span className="pipeline-mobile-copy"><strong>{stage.name}</strong><small>{String(index + 1).padStart(2, "0")} / {stage.tone.toUpperCase()}</small></span>
                </button>
                {index < stages.length - 1 && <span className="pipeline-mobile-connector" aria-hidden="true"><i /></span>}
              </div>
            );
          })}
        </div>
      </div>

      <div className="pipeline-preview-detail" aria-live="polite">
        <span className="pipeline-preview-step">{String(activeStage + 1).padStart(2, "0")} / 06</span>
        <div><strong>{stages[activeStage].name}</strong><p>{stages[activeStage].detail}</p></div>
        <span className="pipeline-preview-ready"><i /> {project.status}</span>
      </div>
      <span className="pipeline-preview-note">Illustration based on documented project architecture</span>
    </div>
  );
}

function UptimeDashboardPreview() {
  const previewRef = useRef<HTMLDivElement>(null);
  const inView = usePreviewVisibility(previewRef);
  const [showRepositoryImage, setShowRepositoryImage] = useState(false);
  return (
    <div ref={previewRef} className={`showcase-preview showcase-upwatch-preview${inView ? " is-visible" : ""}`} aria-label={showRepositoryImage ? "UpWatch dashboard screenshot from the public repository" : "Illustrative uptime monitoring dashboard preview"}>
      <div className="browser-bar">
        <div className="preview-window-controls" aria-hidden="true"><i /><i /><i /></div>
        <div className="browser-address"><span /> dashboard.preview</div>
        <span className="preview-browser-mark">UPWATCH</span>
        <button className="preview-screenshot-toggle" type="button" aria-pressed={showRepositoryImage} onClick={() => setShowRepositoryImage((value) => !value)}>
          {showRepositoryImage ? "Illustration" : "Screenshot"}
        </button>
      </div>
      {showRepositoryImage ? (
        <figure className="upwatch-screenshot">
          <Image
            src="https://raw.githubusercontent.com/sumansorav123/upWatch-monitoring-System/main/dashboard.webp"
            alt="UpWatch monitoring dashboard screenshot from the public repository"
            fill
            sizes="(max-width: 767px) 100vw, 50vw"
            unoptimized
          />
          <figcaption>Actual dashboard screenshot · public repository</figcaption>
        </figure>
      ) : (
        <div className="uptime-dashboard">
          <div className="uptime-side-rail" aria-hidden="true"><span className="uptime-logo"><ActivityIcon /></span><i /><i /><i /><i /></div>
          <div className="uptime-main">
            <div className="uptime-heading"><div><span className="uptime-kicker">MONITORING OVERVIEW</span><strong>Website health</strong></div><span className="uptime-status"><i /> Checking</span></div>
            <div className="uptime-site-row"><span className="uptime-site-icon"><Code2 size={16} /></span><span><strong>monitored.example</strong><small>Illustrative interface · sample data</small></span><span className="uptime-up"><i /> Online</span></div>
            <div className="uptime-chart-card">
              <div className="uptime-chart-heading"><span>Response time</span><span>RECENT CHECKS</span></div>
              <svg className="uptime-line-chart" viewBox="0 0 440 92" role="img" aria-label="Illustrative response time trend, not actual monitoring results">
                <path d="M0 22H440M0 48H440M0 74H440" className="chart-grid-line" />
                <path d="M0 57 C24 50 30 37 53 43 S87 58 111 42 S149 33 170 46 S209 49 228 33 S264 23 281 40 S321 54 338 34 S376 29 394 42 S425 48 440 24" className="uptime-chart-area" />
                <path d="M0 57 C24 50 30 37 53 43 S87 58 111 42 S149 33 170 46 S209 49 228 33 S264 23 281 40 S321 54 338 34 S376 29 394 42 S425 48 440 24" className="uptime-chart-line" />
                <circle cx="440" cy="24" r="4" className="uptime-chart-point" />
              </svg>
            </div>
            <div className="uptime-history" aria-hidden="true">
              <div className="uptime-history-heading"><span>Recent check history</span><span>ILLUSTRATIVE</span></div>
              <div className="uptime-bars">{Array.from({ length: 28 }, (_, index) => <i key={index} style={{ "--bar-index": index } as React.CSSProperties} />)}</div>
            </div>
            <div className="uptime-footer-note"><Radio size={12} /> Scheduled checks · incident tracking</div>
          </div>
        </div>
      )}
    </div>
  );
}

function ActivityIcon() {
  return <AudioLines size={17} aria-hidden="true" />;
}

function ClassroomPreview() {
  const previewRef = useRef<HTMLDivElement>(null);
  const inView = usePreviewVisibility(previewRef);
  return (
    <div ref={previewRef} className={`showcase-preview showcase-classroom-preview${inView ? " is-visible" : ""}`} aria-label="Illustrative inclusive virtual classroom interface">
      <div className="classroom-topbar">
        <div className="preview-window-controls" aria-hidden="true"><i /><i /><i /></div>
        <span>CLASSROOM · INTERFACE PREVIEW</span>
        <span className="classroom-live"><i /> SESSION UI</span>
      </div>
      <div className="classroom-stage">
        <div className="classroom-video-grid">
          <div className="classroom-video classroom-teacher">
            <div className="classroom-avatar"><UsersRound size={23} /></div>
            <span>Teacher</span>
            <i className="classroom-speaking" />
          </div>
          <div className="classroom-video classroom-student">
            <div className="classroom-avatar"><UsersRound size={21} /></div>
            <span>Student</span>
            <div className="classroom-caption-indicator"><AudioLines size={12} /> Captions</div>
          </div>
        </div>
        <div className="classroom-caption-panel">
          <div className="caption-label"><AudioLines size={13} /> LIVE CAPTIONS <span>PREVIEW</span></div>
          <p>Welcome to today’s lesson. <i /><b /><i /></p>
        </div>
        <div className="classroom-controls" aria-hidden="true">
          <span><AudioLines size={14} /></span><span><Radio size={14} /></span><span><UsersRound size={14} /></span><span className="classroom-control-end"><Check size={14} /></span>
        </div>
      </div>
      <span className="classroom-disclaimer">Illustrative interface · prototype, not a live classroom</span>
    </div>
  );
}

function FlagshipProject({ project }: { project: Project }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.article
      className="featured-flagship showcase-card"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <DataPipelinePreview project={project} />
      <div className="flagship-copy">
        <div className="showcase-label-row">
          <span className="showcase-category"><i /> 01 / DATA ENGINEERING</span>
          <span className="showcase-flag">FLAGSHIP PROJECT</span>
        </div>
        <div className="flagship-title-block">
          <h3>{project.name}</h3>
          <p>{project.description}</p>
        </div>
        <ProjectMetrics project={project} />
        <TechnologyBadges technologies={project.technologies} />
        <ProjectActions project={project} />
      </div>
    </motion.article>
  );
}

function SecondaryProject({ project, index }: { project: Project; index: number }) {
  const reduceMotion = useReducedMotion();
  const isUpwatch = project.slug === "upwatch-monitoring-system";

  return (
    <motion.article
      className={`showcase-card secondary-project ${isUpwatch ? "accent-upwatch" : "accent-signbridge"}`}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduceMotion ? 0 : 0.58, delay: reduceMotion ? 0 : index * 0.1, ease: [0.22, 1, 0.36, 1] }}
    >
      {isUpwatch ? <UptimeDashboardPreview /> : <ClassroomPreview />}
      <div className="secondary-project-copy">
        <span className="showcase-category"><i /> 0{index + 2} / {isUpwatch ? "FULL-STACK ENGINEERING" : "ACCESSIBILITY / AI PROTOTYPE"}</span>
        <div className="secondary-project-title">
          <h3>{project.name}</h3>
          <span className="showcase-status">{project.status}</span>
        </div>
        <p className="secondary-project-description">{project.description}</p>
        <TechnologyBadges technologies={project.technologies.slice(0, 4)} />
        <ProjectActions project={project} />
      </div>
    </motion.article>
  );
}

export function FeaturedProjects({ projects }: { projects: Project[] }) {
  const flagship = projects.find((project) => project.slug === "ecommerce-analytics-platform");
  const secondary = projects.filter((project) => project.slug !== "ecommerce-analytics-platform").slice(0, 2);

  if (!flagship) return null;

  return (
    <section className="section featured-work-section" id="selected-work" aria-labelledby="selected-work-title">
      <div className="container featured-work-container">
        <div className="featured-work-heading">
          <div className="featured-heading-copy">
            <span className="section-kicker">01 / FEATURED PROJECTS</span>
            <h2 id="selected-work-title">Selected Work<span>.</span></h2>
            <p>A collection of projects exploring data engineering, software development, and intelligent applications.</p>
          </div>
          <Link className="showcase-explore-link" href="/projects">Explore all projects <ArrowUpRight size={16} /></Link>
        </div>

        <div className="featured-project-list">
          <FlagshipProject project={flagship} />
          <div className="secondary-project-grid">
            {secondary.map((project, index) => <SecondaryProject project={project} index={index} key={project.slug} />)}
          </div>
        </div>
        <div className="featured-view-all">
          <Link className="showcase-view-all-link" href="/projects">View all projects <ArrowRight size={16} /></Link>
        </div>
      </div>
    </section>
  );
}
