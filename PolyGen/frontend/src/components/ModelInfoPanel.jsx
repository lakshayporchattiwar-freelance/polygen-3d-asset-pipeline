
import React from "react";
import "./ModelInfoPanel.css";

const formatFileSize = (size) => {
  if (size === null || size === undefined || size === "") {
    return "Not available";
  }

  if (typeof size === "string") {
    return size;
  }

  if (!Number.isFinite(size) || size < 0) {
    return "Not available";
  }

  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
};

const formatCount = (value) => {
  if (value === null || value === undefined || value === "") {
    return "Not available";
  }

  const number = Number(value);

  return Number.isFinite(number)
    ? number.toLocaleString()
    : "Not available";
};

const formatDimensions = (dimensions) => {
  if (!dimensions) return "Not available";

  const values = Array.isArray(dimensions)
    ? dimensions
    : [dimensions.x, dimensions.y, dimensions.z];

  if (
    values.length !== 3 ||
    values.some((value) => !Number.isFinite(Number(value)))
  ) {
    return "Not available";
  }

  return values
    .map((value) => Number(value).toFixed(2))
    .join(" × ");
};

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function ModelInfoPanel({
  modelName = "Generated Model",
  format = "GLB",
  fileSize = null,
  dimensions = null,
  triangleCount = null,
  vertexCount = null,
  meshCount = null,
  materialCount = null,
  generationDate = null,
  hasTexture = null,
  hasVertexColors = null,
  status = null,
}) {
  const details = [
    {
      label: "File Format",
      value: format || "Not available",
    },
    {
      label: "File Size",
      value: formatFileSize(fileSize),
    },
    {
      label: "Dimensions",
      value: formatDimensions(dimensions),
    },
    {
      label: "Triangles",
      value: formatCount(triangleCount),
    },
    {
      label: "Vertices",
      value: formatCount(vertexCount),
    },
    {
      label: "Meshes",
      value: formatCount(meshCount),
    },
    {
      label: "Materials",
      value: formatCount(materialCount),
    },
    {
      label: "Textures",
      value:
        typeof hasTexture === "boolean"
          ? hasTexture
            ? "Yes"
            : "No"
          : "Not available",
    },
    {
      label: "Vertex Colors",
      value:
        typeof hasVertexColors === "boolean"
          ? hasVertexColors
            ? "Yes"
            : "No"
          : "Not available",
    },
    {
      label: "Generated",
      value: formatDate(generationDate),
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
          <p>Technical information about your 3D asset</p>
        </div>

        <span className="model-format-badge">
          {format || "3D"}
        </span>
      </div>

      <div className="model-info-grid">
        {details.map((item) => (
          <div className="model-info-item" key={item.label}>
            <span className="model-info-label">
              {item.label}
            </span>

            <strong className="model-info-value">
              {item.value}
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}
