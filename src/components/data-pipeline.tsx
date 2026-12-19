"use client";

import { useState } from "react";
import { ArrowDown, Check, Database, FileSpreadsheet, Layers3, SearchCheck } from "lucide-react";
import type { Project } from "@/data/projects";

const icons = [FileSpreadsheet, Database, SearchCheck, Layers3, Check];

export function DataPipeline({ project }: { project: Project }) {
  const [selected, setSelected] = useState(0);
  const active = project.architecture[selected];
  return (
    <section className="panel" aria-labelledby="architecture-title">
      <div className="section-header" style={{ marginBottom: 20 }}>
        <div><span className="section-kicker">Architecture</span><h2 id="architecture-title" style={{ fontSize: 22 }}>{project.slug === "ecommerce-analytics-platform" ? "From raw files to reporting" : "How the pieces connect"}</h2></div>
        <span className="tag">Interactive diagram</span>
      </div>
      <div className="architecture" role="list" aria-label="Project data architecture">
        {project.architecture.map((node, index) => {
          const Icon = icons[index % icons.length];
          return (
            <div key={node.name} role="listitem">
              <button
                type="button"
                aria-pressed={selected === index}
                className="architecture-node"
                onClick={() => setSelected(index)}
                style={{ width: "100%", textAlign: "left", cursor: "pointer", borderColor: selected === index ? "var(--accent)" : undefined }}
              >
                <span className="architecture-number"><Icon size={16} aria-hidden="true" /></span>
                <span><h3>{node.name}</h3><p>{node.detail}</p></span>
                {index < project.architecture.length - 1 ? <ArrowDown size={16} aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}
              </button>
            </div>
          );
        })}
      </div>
      <div className="architecture-detail" aria-live="polite">
        <div><span className="section-kicker">Selected layer</span><strong>{active.name}</strong><p>{active.detail}</p></div>
        <div className="architecture-detail-grid">
          {active.technology && <div><span>Technology</span><strong>{active.technology}</strong></div>}
          {active.input && <div><span>Input</span><strong>{active.input}</strong></div>}
          {active.output && <div><span>Output</span><strong>{active.output}</strong></div>}
          {active.checks && <div><span>Validation</span><strong>{active.checks}</strong></div>}
        </div>
      </div>
    </section>
  );
}
