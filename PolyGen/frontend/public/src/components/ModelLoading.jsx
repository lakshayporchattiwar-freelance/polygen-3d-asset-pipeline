
import React from "react";
import "./ModelLoading.css";

const ModelLoading = ({
  message = "Loading your 3D model...",
  progress = null,
}) => {
  const validProgress =
    typeof progress === "number"
      ? Math.min(100, Math.max(0, progress))
      : null;

  return (
    <div className="model-loading-container">
      <div className="model-loading-content">
        <div className="model-loading-spinner"></div>

        <h3>{message}</h3>

        <p>
          Preparing your 3D asset for interactive visualization.
        </p>

        {validProgress !== null && (
          <div className="model-loading-progress">
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${validProgress}%` }}
              />
            </div>

            <span>{Math.round(validProgress)}%</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModelLoading;