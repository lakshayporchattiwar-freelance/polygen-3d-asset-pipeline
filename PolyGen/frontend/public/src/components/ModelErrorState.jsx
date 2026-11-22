
import React from "react";
import "./ModelErrorState.css";

const ModelErrorState = ({
  title = "Unable to Load 3D Model",
  message = "Something went wrong while loading your 3D asset. Please try again.",
  onRetry,
}) => {
  return (
    <section className="model-error-state">
      <div className="model-error-icon">!</div>

      <div className="model-error-content">
        <h3>{title}</h3>
        <p>{message}</p>

        {onRetry && (
          <button
            type="button"
            className="model-error-retry"
            onClick={onRetry}
          >
            Try Again
          </button>
        )}
      </div>
    </section>
  );
};

export default ModelErrorState;