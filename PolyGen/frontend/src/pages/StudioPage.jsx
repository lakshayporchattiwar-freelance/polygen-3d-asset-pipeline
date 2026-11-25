import React from "react";
import { Link } from "react-router-dom";

export default function StudioPage() {
  return (
    <div className="studio-page">
      <div className="hero-section">
        <div className="hero-badge">
          <span className="green-dot"></span>
          AI-Powered 3D Generation
        </div>
        <h1>Turn Your Imagination Into <span className="gradient-text">3D</span></h1>
        <p className="hero-subtitle">Transform simple text prompts into stunning 3D assets with the power of AI.</p>
      </div>
      <div className="studio-workspace">
        <div className="glass-panel prompt-panel">
          <p style={{ color: "var(--text-2)", fontSize: "0.875rem" }}>Phase 3: Prompt panel will go here</p>
        </div>
        <div className="glass-panel viewer-panel">
          <p style={{ color: "var(--text-2)", fontSize: "0.875rem" }}>Phase 4: 3D Viewer will go here</p>
        </div>
        <div className="glass-panel info-panel">
          <p style={{ color: "var(--text-2)", fontSize: "0.875rem" }}>Phase 5: Info card will go here</p>
        </div>
      </div>
      <div className="stepper-area">
        <p style={{ color: "var(--text-3)", fontSize: "0.75rem" }}>Phase 3: Status stepper will go here</p>
      </div>
      <div className="recent-assets-area">
        <p style={{ color: "var(--text-3)", fontSize: "0.75rem" }}>Phase 5: Recent Assets will go here</p>
      </div>
    </div>
  );
}