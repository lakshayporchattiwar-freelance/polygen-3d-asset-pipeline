
import React from "react";

import ModelViewer from "./ModelViewer";
import ModelInfoPanel from "./ModelInfoPanel";
import "./ModelPreviewPanel.css";

/**
 * Combined preview panel for PolyGen.
 *
 * Displays the generated 3D model and its metadata.
 *
 * Example:
 * <ModelPreviewPanel
 *   modelUrl="/models/sample.glb"
 *   modelName="Medieval Sword"
 *   fileSize="2.5 MB"
 *   dimensions="2 x 0.2 x 0.1"
 *   polygonCount="15,000"
 * />
 */

const ModelPreviewPanel = ({
  modelUrl = "",
  modelName = "Generated Model",
  format = "GLB",
  fileSize = "Not available",
  dimensions = "Not available",
  polygonCount = "Not available",
  onLoad,
  onRetry,
}) => {
  return (
    <section className="model-preview-panel">
      <div className="model-preview-heading">
        <div>
          <h2>Generated Asset</h2>
          <p>Preview and inspect your 3D model</p>
        </div>

        <span className="model-preview-status">
          {modelUrl ? "Preview available" : "Waiting for model"}
        </span>
      </div>

      <div className="model-preview-layout">
        <div className="model-preview-viewer">
          <ModelViewer
            modelUrl={modelUrl}
            height="480px"
            onLoad={onLoad}
            onRetry={onRetry}
          />
        </div>

        <aside className="model-preview-information">
          <ModelInfoPanel
            modelName={modelName}
            format={format}
            fileSize={fileSize}
            dimensions={dimensions}
            polygonCount={polygonCount}
          />
        </aside>
      </div>
    </section>
  );
};

export default ModelPreviewPanel;
