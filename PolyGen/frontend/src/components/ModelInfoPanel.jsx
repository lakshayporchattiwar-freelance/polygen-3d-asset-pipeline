import React, { useState, useCallback } from "react";
import "./ModelInfoPanel.css";

export default function ModelInfoPanel({
  modelName = "Generated Model",
  format = "GLB",
  fileSize = "Not available",
  dimensions = null,
  triangleCount = null,
  generationDate = null,
  hasTexture = false,
  status = null,
}) {
  const details = [
    { label: "Model Name", value: modelName },
    { label: "File Format", value: format },
    { label: "File Size", value: fileSize },
    {
      label: "Dimensions",
      value: dimensions
        ? `${dimensions[0].toFixed(2)} × ${dimensions[1].toFixed(2)} × ${dimensions[2].toFixed(2)}`
        : "Not available",
    },
    {
      label: "Triangles",
      value: triangleCount !== null ? triangleCount.toLocaleString() : "Not available",
    },
    {
      label: "Texture",
      value: hasTexture ? "Yes (vertex colors)" : "No",
    },
    {
      label: "Generated",
      value: generationDate
        ? new Date(generationDate).toLocaleDateString()
        : "Not available",
    },
  ];

  if (status) {
    details.unshift({
      label: "Status",
      value: status,
    });
  }

  return (
    <section className="model-info-panel glass-secondary">
      <div className="model-info-header">
        <div>
          <h3>Model Information</h3>
          <p>Details of your generated 3D asset</p>
        </div>
        <span className="model-format-badge">{format}</span>
      </div>

      <div className="model-info-grid">
        {details.map((item) => (
          <div className="model-info-item" key={item.label}>
            <span className="model-info-label">{item.label}</span>
            <strong className="model-info-value">
              {item.value || "Not available"}
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}