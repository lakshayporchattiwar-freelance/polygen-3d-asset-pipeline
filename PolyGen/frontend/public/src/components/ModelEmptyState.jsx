
import React from "react";

const ModelEmptyState = ({
  title = "Your 3D model will appear here",
  description = "Enter a text prompt and generate your first 3D asset to preview it here.",
  onGenerate,
  isGenerating = false,
}) => {
  return (
    <div className="model-empty-state">
      <div className="empty-state-content">
        <div className="empty-state-icon">
          <svg
            width="64"
            height="64"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M32 5L55 18V45L32 59L9 45V18L32 5Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M9 18L32 32L55 18M32 32V59M20 12L43 26"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h3>{title}</h3>

        <p>{description}</p>

        <div className="empty-state-tips">
          <span>✦ Text-to-3D Generation</span>
          <span>✦ Interactive 3D Preview</span>
          <span>✦ GLB Model Export</span>
        </div>

        {onGenerate && (
          <button
            type="button"
            className="empty-state-button"
            onClick={onGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? "Generating..." : "Start Generating"}
          </button>
        )}
      </div>
    </div>
  );
};

export default ModelEmptyState;