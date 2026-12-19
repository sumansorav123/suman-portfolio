import type { Metadata } from "next";
import { skillGroups } from "@/data/skills";

export const metadata: Metadata = {
  title: "Uses",
  description: "Tools and technologies used in Suman Sorav's public development projects.",
};

export default function UsesPage() {
  return (
    <div className="container page-shell">
      <header className="page-heading"><span className="section-kicker">Tools & setup</span><h1>What I use to build</h1><p>A practical look at the tools and technologies represented in my current public work. I haven’t listed unverified hardware or operating-system details.</p></header>
      <div className="skill-groups">{skillGroups.map((group) => <section className="skill-group" key={group.name}><h2>{group.name}</h2><p>{group.summary}</p><div className="skill-chips">{group.skills.map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div></section>)}</div>
      <div className="panel" style={{ marginTop: 17 }}><h2>Project environments</h2><p>The public projects use different environments: Python and Jupyter for analytics, PostgreSQL/Neon for the data platform, Node.js and Vite for UpWatch, and browser-native modules for SignBridge. Check each repository README for project-specific setup and prerequisites.</p></div>
    </div>
  );
}
