
import React from "react";
import {
  formatFileSize,
  formatDate,
  formatNumber,
  truncate,
} from "../utils/formatters";
import "./InspectorCard.css";

export default function InspectorCard({
  title = "No model yet",
  status = null,
  format = "—",
  fileSize = null,
  dimensions = null,
  triangleCount = null,
  vertexCount = null,
  meshCount = null,
  materialCount = null,
  textureCount = null,
  hasTexture = false,
  generationDate = null,
  isEmpty = false,
  isError = false,
  errorMessage = null,
  onRetry = null,

  // Optimization properties
  optimizationStatus = "Unknown",
  polygonLevel = "Unknown",
  meshLevel = "Unknown",
  materialLevel = "Unknown",
  textureLevel = "Unknown",
  recommendations = [],
}) {
  const statusColors = {
    completed: "success",
    active: "processing",
    submitting: "processing",
    processing: "processing",
    optimizing: "processing",
    queued: "queued",
    failed: "failed",
  };

  const statusLabels = {
    completed: "Completed",
    active: "Processing",
    submitting: "Submitting",
    processing: "Processing",
    optimizing: "Optimizing",
    queued: "Queued",
    failed: "Failed",
  };

  const statusType = status
    ? statusColors[status] || "queued"
    : null;

  const getLevelClass = (level) => {
    const normalized = String(level || "unknown").toLowerCase();

    if (normalized === "low") return "low";
    if (normalized === "moderate") return "moderate";
    if (normalized === "high") return "high";

    return "unknown";
  };

  const getOptimizationClass = (value) => {
    const normalized = String(value || "unknown")
      .toLowerCase()
      .replace(/\s+/g, "-");

    if (normalized === "good") return "good";
    if (normalized === "needs-review") return "needs-review";
    if (normalized === "heavy") return "heavy";

    return "unknown";
  };

  if (isEmpty) {
    return (
      <section className="inspector-card">
        <div className="inspector-header">
          <div>
            <span className="inspector-eyebrow">ASSET DETAILS</span>
            <h3>Model Information</h3>
          </div>
          <span className="inspector-placeholder-icon">3D</span>
        </div>

        <div className="inspector-empty">
          <div className="inspector-empty-icon">◇</div>
          <h4>No model yet</h4>
          <p>
            Your generated model details will appear here once
            generation is complete.
          </p>
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="inspector-card">
        <div className="inspector-header">
          <div>
            <span className="inspector-eyebrow">ASSET DETAILS</span>
            <h3>Model Information</h3>
          </div>
          <span className="inspector-status failed">Failed</span>
        </div>

        <div className="inspector-error">
          <div className="inspector-error-icon">!</div>
          <h4>Generation failed</h4>
          <p>
            {errorMessage || "Unable to generate your 3D model."}
          </p>

          {onRetry && (
            <button
              type="button"
              className="inspector-retry-btn"
              onClick={onRetry}
            >
              Try Again
            </button>
          )}
        </div>
      </section>
    );
  }

  const formattedDimensions = Array.isArray(dimensions)
    ? dimensions
        .map((value) => Number(value).toFixed(2))
        .join(" × ") + " units"
    : dimensions &&
        typeof dimensions === "object" &&
        ["x", "y", "z"].every(
          (key) => dimensions[key] !== undefined
        )
      ? [dimensions.x, dimensions.y, dimensions.z]
          .map((value) => Number(value).toFixed(2))
          .join(" × ") + " units"
      : "Not available";

  const displayMetric = (value) =>
    value !== null && value !== undefined
      ? formatNumber(value)
      : "Not available";

  const details = [
    {
      icon: "FMT",
      label: "File Format",
      value: format || "—",
    },
    {
      icon: "SIZE",
      label: "File Size",
      value: fileSize
        ? formatFileSize(fileSize)
        : "Not available",
    },
    {
      icon: "DIM",
      label: "Dimensions",
      value: formattedDimensions,
    },
    {
      icon: "TRI",
      label: "Triangles",
      value: displayMetric(triangleCount),
    },
    {
      icon: "VTX",
      label: "Vertices",
      value: displayMetric(vertexCount),
    },
    {
      icon: "MSH",
      label: "Meshes",
      value: displayMetric(meshCount),
    },
    {
      icon: "MAT",
      label: "Materials",
      value: displayMetric(materialCount),
    },
    {
      icon: "TEX",
      label: "Textures",
      value:
        textureCount !== null && textureCount !== undefined
          ? displayMetric(textureCount)
          : hasTexture
            ? "Available"
            : "Not available",
    },
    {
      icon: "DATE",
      label: "Generated",
      value: generationDate
        ? formatDate(generationDate)
        : "Not available",
    },
  ];

  const complexityItems = [
    { label: "Polygon Complexity", level: polygonLevel },
    { label: "Mesh Complexity", level: meshLevel },
    { label: "Material Complexity", level: materialLevel },
    { label: "Texture Complexity", level: textureLevel },
  ];

  const safeRecommendations = Array.isArray(recommendations)
    ? recommendations
    : [];

  return (
    <section className="inspector-card">
      <div className="inspector-header">
        <div className="inspector-title-group">
          <span className="inspector-eyebrow">ASSET DETAILS</span>
          <h3 title={title}>{truncate(title, 25)}</h3>
          <p>Technical information about your 3D asset</p>
        </div>

        {statusType && (
          <span className={`inspector-status ${statusType}`}>
            <span className="inspector-status-dot" />
            {statusLabels[status] || status}
          </span>
        )}
      </div>

      <div className="inspector-divider" />

      {/* Existing model information */}
      <div className="inspector-rows">
        {details.map((item) => (
          <div className="inspector-row" key={item.label}>
            <span className="inspector-icon" aria-hidden="true">
              {item.icon}
            </span>

            <span className="inspector-label">
              {item.label}
            </span>

            <strong
              className="inspector-value"
              title={String(item.value)}
            >
              {item.value}
            </strong>
          </div>
        ))}
      </div>

      {/* Optimization Analysis */}
      <div className="optimization-section">
        <div className="optimization-header">
          <div>
            <span className="inspector-eyebrow">
              MODEL QUALITY
            </span>
            <h4>Optimization Analysis</h4>
          </div>

          <span
            className={`optimization-status ${getOptimizationClass(
              optimizationStatus
            )}`}
          >
            {optimizationStatus}
          </span>
        </div>

        {/* Complexity levels */}
        <div className="complexity-list">
          {complexityItems.map((item) => (
            <div
              className="complexity-item"
              key={item.label}
            >
              <span className="complexity-label">
                {item.label}
              </span>

              <span
                className={`complexity-level ${getLevelClass(
                  item.level
                )}`}
              >
                {item.level}
              </span>
            </div>
          ))}
        </div>

        {/* Recommendations */}
        <div className="recommendations-panel">
          <h5>Optimization Recommendations</h5>

          {safeRecommendations.length > 0 ? (
            <ul className="recommendations-list">
              {safeRecommendations.map((recommendation, index) => (
                <li key={index}>{recommendation}</li>
              ))}
            </ul>
          ) : (
            <p>
              No optimization recommendations are available yet.
            </p>
          )}
        </div>

        <p className="optimization-note">
          Analysis is based on the current model inspection
          thresholds.
        </p>
      </div>
    </section>
  );
}
