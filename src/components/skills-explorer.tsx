"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/projects";
import type { skillGroups as groups } from "@/data/skills";

type SkillGroup = (typeof groups)[number];

export function SkillsExplorer({ groups }: { groups: SkillGroup[] }) {
  const [active, setActive] = useState("All");
  const visible = groups.filter((group) => active === "All" || group.name === active);
  return (
    <>
      <div className="filter-row" aria-label="Filter skill categories">
        {["All", ...groups.map((group) => group.name)].map((item) => <button type="button" className={`filter-chip${active === item ? " selected" : ""}`} aria-pressed={active === item} key={item} onClick={() => setActive(item)}>{item}</button>)}
      </div>
      <div className="skill-groups">{visible.map((group) => (
        <section className="skill-group" key={group.name}><h2>{group.name}</h2><p>{group.summary}</p><div className="skill-chips">{group.skills.map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 17 }}>
            {projects.filter((project) => project.technologies.some((technology) => group.skills.includes(technology))).map((project) => <Link className="text-link" href={`/projects/${project.slug}`} key={project.slug}>{project.name} <ArrowUpRight size={12} /></Link>)}
          </div>
        </section>
      ))}</div>
    </>
  );
}
