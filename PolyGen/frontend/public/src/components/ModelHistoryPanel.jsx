
import React from "react";
import "./ModelHistoryPanel.css";

const ModelHistoryPanel = ({
  models = [],
  selectedModelId = null,
  onSelectModel,
}) => {
  return (
    <section className="model-history-panel">
      <div className="history-header">
        <div>
          <h2>Generation History</h2>
          <p>Access your previously generated 3D models</p>
        </div>

        <span className="history-count">
          {models.length} {models.length === 1 ? "Model" : "Models"}
        </span>
      </div>

      {models.length === 0 ? (
        <div className="history-empty">
          <div className="history-empty-icon">◇</div>
          <h3>No models generated yet</h3>
          <p>
            Your generated 3D assets will appear here.
            Start by entering a prompt.
          </p>
        </div>
      ) : (
        <div className="history-list">
          {models.map((model) => (
            <button
              type="button"
              key={model.id}
              className={`history-item ${
                selectedModelId === model.id ? "selected" : ""
              }`}
              onClick={() => onSelectModel?.(model)}
            >
              <div className="history-model-icon">3D</div>

              <div className="history-model-details">
                <h3>{model.name || "Untitled Model"}</h3>
                <p>{model.prompt || "No prompt available"}</p>
                <span>
                  {model.format || "GLB"} 
                  {model.createdAt
                    ? ` • ${model.createdAt}`
                    : ""}
                </span>
              </div>

              <span className="history-arrow">›</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
};

export default ModelHistoryPanel;