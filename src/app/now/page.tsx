import type { Metadata } from "next";
import { learningTopics } from "@/data/skills";

export const metadata: Metadata = {
  title: "Now",
  description: "What Suman Sorav is currently learning and exploring.",
};

export default function NowPage() {
  return (
    <div className="container page-shell">
      <header className="page-heading"><span className="section-kicker">A living snapshot</span><h1>What I’m learning now</h1><p>A few areas I’m exploring as I build toward data engineering work. This page separates learning goals from demonstrated project experience.</p></header>
      <div className="two-column">
        <section className="panel"><span className="section-kicker">Learning topics</span><h2 style={{ marginTop: 10 }}>Building beyond the basics</h2><p>These are active learning areas, not claims of production experience.</p><div className="skill-chips">{learningTopics.map((topic) => <span className="tag" key={topic}>{topic}</span>)}</div></section>
        <section className="panel"><span className="section-kicker">Current focus</span><h2 style={{ marginTop: 10 }}>Strengthen the fundamentals</h2><p>Continue developing practical Python and SQL workflows, data validation habits, relational modeling, and clear analytical reporting through the public portfolio projects.</p></section>
      </div>
    </div>
  );
}
