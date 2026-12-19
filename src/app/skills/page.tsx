import type { Metadata } from "next";
import { SkillsExplorer } from "@/components/skills-explorer";
import { skillGroups, learningTopics } from "@/data/skills";

export const metadata: Metadata = {
  title: "Technical skills",
  description: "Technical skills in Python, SQL, data engineering, PostgreSQL, data processing, and analytics.",
};

export default function SkillsPage() {
  return (
    <div className="container page-shell">
      <header className="page-heading"><span className="section-kicker">Technical expertise</span><h1>My technical toolkit</h1><p>A practical foundation across data preparation, relational databases, analytics, and the tools used to build and share projects.</p></header>
      <SkillsExplorer groups={skillGroups} />
      <section style={{ marginTop: 55 }}>
        <div className="section-header"><div><span className="section-kicker">Learning & exploration</span><h2>Growing into the next layer</h2></div><p>These are learning topics, not production experience or established skills.</p></div>
        <div className="panel"><div className="skill-chips">{learningTopics.map((topic) => <span className="tag" key={topic}>{topic} · learning</span>)}</div></div>
      </section>
    </div>
  );
}
