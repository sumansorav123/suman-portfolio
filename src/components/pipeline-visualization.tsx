"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, Braces, Database, FileSpreadsheet, Layers3, Pause, Play, Sparkles } from "lucide-react";

const stages = [
  { name: "Source data", nodeLabel: "Sources", label: "INPUT", detail: "Nine source datasets provide the raw material for analysis.", icon: FileSpreadsheet },
  { name: "Ingestion", nodeLabel: "Ingest", label: "BRONZE", detail: "Python loads source-shaped data into a durable first layer.", icon: Database },
  { name: "Transform", nodeLabel: "Transform", label: "SILVER", detail: "Clean, typed records are checked before they move forward.", icon: Braces },
  { name: "Data model", nodeLabel: "Model", label: "GOLD", detail: "Relational facts and dimensions make analysis consistent.", icon: Layers3 },
  { name: "Insights", nodeLabel: "Insights", label: "REPORT", detail: "SQL and Power BI help turn structured data into useful answers.", icon: Sparkles },
];

export function PipelineVisualization() {
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const visualRef = useRef<HTMLElement>(null);
  const activeStage = stages[selected];

  useEffect(() => {
    const visual = visualRef.current;
    if (!visual) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "80px" });
    const updateVisibility = () => setPageVisible(document.visibilityState === "visible");
    observer.observe(visual);
    document.addEventListener("visibilitychange", updateVisibility);
    updateVisibility();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  return (
    <section ref={visualRef} className={`hero-visual${paused || !inView || !pageVisible ? " is-paused" : ""}`} aria-labelledby="pipeline-title">
      <div className="visual-topline">
        <div>
          <span className="visual-title">A data path, made dependable</span>
          <h2 id="pipeline-title">From raw input to insight</h2>
        </div>
        <button className="pipeline-play" type="button" aria-label={paused ? "Play data flow animation" : "Pause data flow animation"} aria-pressed={!paused} onClick={() => setPaused((value) => !value)}>
          {paused ? <Play size={14} /> : <Pause size={14} />}
          <span>{paused ? "Play" : "Pause"}</span>
        </button>
      </div>

      <div className="pipeline-map" aria-label="Interactive data pipeline stages">
        {stages.map((stage, index) => {
          const Icon = stage.icon;
          return (
            <div className="pipeline-map-item" key={stage.name}>
              <button
                type="button"
                className={`pipeline-map-node${selected === index ? " is-active" : ""}`}
                aria-pressed={selected === index}
                onClick={() => setSelected(index)}
              >
                <span className="pipeline-icon"><Icon size={17} aria-hidden="true" /></span>
                <span className="pipeline-node-copy"><strong>{stage.nodeLabel}</strong><small>{stage.label}</small></span>
                {index === 0 && <span className="pipeline-node-indicator" aria-hidden="true"><Activity size={13} /></span>}
              </button>
              {index < stages.length - 1 && <span className="pipeline-connector" aria-hidden="true"><i /></span>}
            </div>
          );
        })}
      </div>

      <div className="pipeline-detail" aria-live="polite">
        <span className="pipeline-detail-index">0{selected + 1} / 05</span>
        <p><strong>{activeStage.name}.</strong> {activeStage.detail}</p>
      </div>
      <div className="pipeline-footer"><span>DESIGNED FOR TRACEABILITY</span><span>PYTHON <i>×</i> SQL <i>×</i> DATA</span></div>
    </section>
  );
}
