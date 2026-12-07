import React from "react";
import "./StatusStepper.css";

const STEPS = [{ key: "queued", label: "Queued" }, { key: "processing", label: "Processing" }, { key: "completed", label: "Completed" }];
const clamp = value => value === null || value === undefined || value === "" ? null : (Number.isFinite(Number(value)) ? Math.max(0, Math.min(100, Number(value))) : null);

export default function StatusStepper({ status = null, progress = null, stageMessage = null, error = null }) {
  const normalized = status === "optimizing" ? "processing" : status;
  const activeIndex = normalized === "queued" ? 0 : normalized === "processing" ? 1 : normalized === "completed" ? 2 : normalized === "failed" ? 1 : -1;
  const numericProgress = clamp(progress);
  const isActive = ["queued", "processing", "optimizing"].includes(status);
  const message = status === "failed" ? (error?.message || stageMessage || "Generation failed") : stageMessage || (status === "idle" ? "Your generation progress will appear here." : "Working on your 3D asset…");
  return (
    <section className={`status-stepper ${status === "failed" ? "is-failed" : ""} ${status === "idle" ? "is-idle" : ""}`} aria-label="Generation progress">
      <div className="stepper-track">{STEPS.map((step, index) => { const complete = normalized === "completed" || (activeIndex > index); const current = activeIndex === index && normalized !== "completed"; return <React.Fragment key={step.key}><div className={`stepper-step ${complete ? "completed" : ""} ${current ? "active" : ""} ${status === "failed" && index === 1 ? "failed" : ""}`}><span className="stepper-circle">{complete ? "✓" : index + 1}</span><span className="stepper-label">{step.label}</span></div>{index < STEPS.length - 1 && <div className={`stepper-line ${complete ? "completed" : ""}`} />}</React.Fragment>; })}</div>
      <div className="stepper-message" role="status" aria-live="polite" aria-atomic="true">{isActive && <span className="stepper-loader" aria-hidden="true" />}{message}</div>
      {isActive && <div className={`stepper-progress ${numericProgress === null ? "indeterminate" : ""}`} role="progressbar" aria-label="Generation progress" aria-valuemin={0} aria-valuemax={100} {...(numericProgress === null ? {} : { "aria-valuenow": numericProgress })}><div className="stepper-progress-fill" style={numericProgress === null ? undefined : { width: `${numericProgress}%` }} /></div>}
      {status === "failed" && <p className="stepper-error-detail">You can correct the prompt or try submitting it again.</p>}
    </section>
  );
}
