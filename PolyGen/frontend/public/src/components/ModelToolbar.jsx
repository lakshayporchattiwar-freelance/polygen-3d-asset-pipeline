
import React from "react";
import "./ModelToolbar.css";

const ModelToolbar = ({
  onReset,
  autoRotate,
  onToggleAutoRotate,
  showGrid,
  onToggleGrid,
  modelUrl,
}) => {
  const handleDownload = () => {
    if (!modelUrl) {
      alert("No 3D model available to download.");
      return;
    }

    const link = document.createElement("a");
    link.href = modelUrl;
    link.download = "polygen-3d-model.glb";
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="model-toolbar">
      <button
        type="button"
        className="toolbar-btn"
        onClick={onReset}
        title="Reset camera"
      >
        <span>⟳</span> Reset View
      </button>

      <button
        type="button"
        className={`toolbar-btn ${autoRotate ? "active" : ""}`}
        onClick={onToggleAutoRotate}
        title="Toggle automatic rotation"
      >
        <span>↻</span> Auto Rotate
      </button>

      <button
        type="button"
        className={`toolbar-btn ${showGrid ? "active" : ""}`}
        onClick={onToggleGrid}
        title="Toggle grid"
      >
        <span>▦</span> Grid
      </button>

      <button
        type="button"
        className="toolbar-btn download-btn"
        onClick={handleDownload}
        disabled={!modelUrl}
        title="Download 3D model"
      >
        <span>↓</span> Download GLB
      </button>
    </div>
  );
};

export default ModelToolbar;