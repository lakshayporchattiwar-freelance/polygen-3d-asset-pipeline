import React from "react";
import { formatFileSize, formatDate, formatNumber, truncate } from "../utils/formatters";

export default function InspectorCard({
  title = "No model yet",
  status = null,
  format = "—",
  fileSize = null,
  dimensions = null,
  triangleCount = null,
  hasTexture = false,
  generationDate = null,
  isEmpty = false,
  isError = false,
  errorMessage = null,
  onRetry = null,
}) {
  const statusColors = {
    completed: { bg: "rgba(32,180,134,0.14)", text: "#20B486", label: "Completed" },
    processing: { bg: "rgba(118,84,232,0.14)", text: "#7654E8", label: "Processing" },
    optimizing: { bg: "rgba(118,84,232,0.14)", text: "#7654E8", label: "Optimizing" },
    queued: { bg: "rgba(245,158,11,0.14)", text: "#F59E0B", label: "Queued" },
    failed: { bg: "rgba(239,68,68,0.14)", text: "#EF4444", label: "Failed" },
  };

  const sc = status ? statusColors[status] || statusColors.queued : null;

  if (isEmpty) {
    return (
      <div className="inspector-card glass-secondary">
        <div className="inspector-header">
          <h3>Model Information</h3>
        </div>
        <div className="inspector-empty">
          <p>No model yet</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="inspector-card glass-secondary">
        <div className="inspector-header">
          <h3>Model Information</h3>
        </div>
        <div className="inspector-error">
          <p>{errorMessage || "Failed to load model"}</p>
          {onRetry && (
            <button className="inspector-retry-btn" onClick={onRetry}>
              Try Again
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="inspector-card glass-secondary">
      <div className="inspector-header">
        <h3 title={title}>{truncate(title, 24)}</h3>
        {sc && (
          <span className="status-chip" style={{ background: sc.bg, color: sc.text }}>
            {sc.label}
          </span>
        )}
      </div>
      <div className="inspector-divider"></div>
      <div className="inspector-rows">
        <div className="inspector-row">
          <span className="inspector-icon">📄</span>
          <span className="inspector-label">Format</span>
          <strong className="inspector-value">{format || "—"}</strong>
        </div>
        <div className="inspector-row">
          <span className="inspector-icon">📦</span>
          <span className="inspector-label">File Size</span>
          <strong className="inspector-value">{formatFileSize(fileSize)}</strong>
        </div>
        <div className="inspector-row">
          <span className="inspector-icon">📐</span>
          <span className="inspector-label">Dimensions</span>
          <strong className="inspector-value">
            {dimensions
              ? `${dimensions[0].toFixed(1)} × ${dimensions[1].toFixed(1)} × ${dimensions[2].toFixed(1)}`
              : "—"}
          </strong>
        </div>
        <div className="inspector-row">
          <span className="inspector-icon">🔺</span>
          <span className="inspector-label">Triangles</span>
          <strong className="inspector-value">{formatNumber(triangleCount)}</strong>
        </div>
        {hasTexture !== null && (
          <div className="inspector-row">
            <span className="inspector-icon">🎨</span>
            <span className="inspector-label">Texture</span>
            <strong className="inspector-value">{hasTexture ? "Yes" : "No"}</strong>
          </div>
        )}
        {generationDate && (
          <div className="inspector-row">
            <span className="inspector-icon">📅</span>
            <span className="inspector-label">Generated</span>
            <strong className="inspector-value">{formatDate(generationDate)}</strong>
          </div>
        )}
      </div>
    </div>
  );
}