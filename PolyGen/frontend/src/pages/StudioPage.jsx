import React from "react";
import Hero from "../components/Hero";
import PromptPanel from "../components/PromptPanel";
import StatusStepper from "../components/StatusStepper";
import { useGeneration } from "../hooks/useGeneration";
import "./StudioPage.css";

export default function StudioPage() {
  const { status, progress, stageMessage, submit, reset, error } = useGeneration();

  const handleGenerate = (payload) => {
    submit(payload.prompt, payload.quality);
  };

  return (
    <div className="studio-page">
      <Hero />
      <div className="studio-workspace">
        <div className="glass-panel prompt-panel">
          <PromptPanel
            onGenerate={handleGenerate}
            isGenerating={status === "submitting" || status === "active"}
          />
        </div>
        <div className="glass-panel viewer-panel">
          <p style={{ color: "var(--text-2)", fontSize: "0.875rem" }}>Phase 4: 3D Viewer will go here</p>
        </div>
        <div className="glass-panel info-panel">
          <p style={{ color: "var(--text-2)", fontSize: "0.875rem" }}>Phase 5: Info card will go here</p>
        </div>
      </div>
      <div className="stepper-area">
        <StatusStepper
          status={status === "idle" ? null : status}
          progress={progress}
          stageMessage={stageMessage}
        />
        {error && (
          <p style={{ color: "#EF4444", marginTop: "8px", fontSize: "14px" }}>
            {error.message || error.code}
          </p>
        )}
      </div>
    </div>
  );
}