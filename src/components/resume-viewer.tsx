"use client";

import { Maximize2, Minimize2, Printer } from "lucide-react";
import { useState } from "react";

export function ResumeViewer({ children }: { children: React.ReactNode }) {
  const [fullscreen, setFullscreen] = useState(false);
  return (
    <div className={fullscreen ? "resume-preview-overlay" : ""}>
      <div className="resume-toolbar">
        <button className="button button-outline button-small" type="button" onClick={() => window.print()}><Printer size={13} /> Print / Save as PDF</button>
        <button className="button button-outline button-small" type="button" aria-pressed={fullscreen} onClick={() => setFullscreen((value) => !value)}>{fullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}{fullscreen ? "Exit preview" : "Fullscreen preview"}</button>
      </div>
      {children}
    </div>
  );
}
