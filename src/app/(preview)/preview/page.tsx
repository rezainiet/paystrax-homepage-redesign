"use client";

import { useState } from "react";
import "@/styles/preview/compare.css";

const OPTIONS = [
  { id: "concept-a", label: "Concept A: Enterprise Fintech", url: "/preview/concept-a/" },
  { id: "concept-b", label: "Concept B: Financial Infra", url: "/preview/concept-b/" },
  { id: "concept-c", label: "Concept C: Modern Minimal", url: "/preview/concept-c/" },
  { id: "baseline", label: "Original Baseline (/)", url: "/" },
];

const VIEWPORTS = [
  { id: "100%", label: "Full Width" },
  { id: "1440px", label: "Desktop (1440px)" },
  { id: "768px", label: "Tablet (768px)" },
  { id: "390px", label: "Mobile (390px)" },
];

export default function PreviewComparisonPage() {
  const [active, setActive] = useState(OPTIONS[0]);
  const [width, setWidth] = useState("100%");

  return (
    <div className="cmp-shell">
      <header className="cmp-bar">
        <div className="cmp-title">
          <span>Paystrax Design Exploration</span>
          <span className="cmp-badge">Private Preview</span>
        </div>

        <div className="cmp-controls" role="group" aria-label="Concept selector">
          {OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`cmp-btn ${active.id === opt.id ? "is-active" : ""}`}
              onClick={() => setActive(opt)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="cmp-controls" role="group" aria-label="Viewport selector">
          {VIEWPORTS.map((vp) => (
            <button
              key={vp.id}
              type="button"
              className={`cmp-btn ${width === vp.id ? "is-active" : ""}`}
              onClick={() => setWidth(vp.id)}
            >
              {vp.label}
            </button>
          ))}
          <a className="cmp-btn" href={active.url} target="_blank" rel="noopener noreferrer">
            Open Tab ↗
          </a>
        </div>
      </header>

      <main className="cmp-stage">
        <iframe
          key={active.url}
          src={active.url}
          title={active.label}
          className="cmp-frame"
          style={{ width }}
        />
      </main>
    </div>
  );
}
