import React from "react";

const STEPS = [
  { id: "queued", label: "Queued", icon: "clock" },
  { id: "processing", label: "Processing", icon: "loader" },
  { id: "completed", label: "Completed", icon: "check" },
];

function StepIcon({ type, active, completed, failed }) {
  const color = failed ? "#EF4444" : completed ? "#20B486" : active ? "#7654E8" : "#9CA3AF";
  const fill = active || completed ? color : "transparent";
  const stroke = color;

  if (type === "clock") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    );
  }
  if (type === "loader") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={active ? "stepper-spin" : ""}>
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
      </svg>
    );
  }
  if (type === "check") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    );
  }
  return null;
}

export default function StatusStepper({ status, progress, stageMessage }) {
  const isProcessing = status === "processing" || status === "optimizing";
  const isCompleted = status === "completed";
  const isFailed = status === "failed";

  const activeStep = isFailed ? 1 : isCompleted ? 2 : isProcessing ? 1 : status === "queued" ? 0 : -1;

  return (
    <div className="stepper" role="status" aria-live="polite">
      {STEPS.map((step, index) => {
        const isActive = index === activeStep;
        const isCompletedStep = index < activeStep || (index === activeStep && isCompleted);
        const isFailedStep = isFailed && index === activeStep;

        return (
          <React.Fragment key={step.id}>
            {index > 0 && <div className={`stepper-line ${index <= activeStep ? "active" : ""}`} />}
            <div className={`stepper-step ${isActive ? "active" : ""} ${isCompletedStep ? "completed" : ""} ${isFailedStep ? "failed" : ""}`}>
              <div className={`stepper-circle ${isActive ? "active" : ""} ${isCompletedStep ? "completed" : ""} ${isFailedStep ? "failed" : ""}`}>
                <StepIcon type={step.icon} active={isActive} completed={isCompletedStep} failed={isFailedStep} />
              </div>
              <span className="stepper-label">{step.label}</span>
            </div>
          </React.Fragment>
        );
      })}
      {stageMessage && (
        <p className="stepper-message">{stageMessage}</p>
      )}
      {progress !== null && progress !== undefined && (
        <div className="stepper-progress">
          <div className="stepper-progress-bar" style={{ width: `${progress}%` }} />
        </div>
      )}
    </div>
  );
}
