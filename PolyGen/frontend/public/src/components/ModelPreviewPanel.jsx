
import React from "react";
import ModelViewer from "./ModelViewer";
import ModelInfoPanel from "./ModelInfoPanel";
import ModelDownloadButton from "./ModelDownloadButton";
import "./ModelPreviewPanel.css";

const ModelPreviewPanel = ({
  modelUrl = "",
  modelName = "Generated Model",
  format = "GLB",
  fileSize = "Not available",
  dimensions = "Not available",
  polygonCount = "Not available",
  downloadFileName = "generated-asset.glb",
  onLoad,
  onRetry,
  onDownload,
}) => {
  return (
    <section className="model-preview-panel">
      <div className="model-preview-heading">
        <div>
          <h2>Model Preview</h2>
          <p>Explore your generated 3D asset</p>
        </div>

        <span className="model-preview-status">
          {modelUrl ? "Model Ready" : "Waiting for Model"}
        </span>
      </div>

      <div className="model-preview-grid">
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

          <ModelDownloadButton
            fileUrl={modelUrl}
            fileName={downloadFileName}
            disabled={!modelUrl}
            onDownload={onDownload}
          />
        </aside>
      </div>
    </section>
  );
};

export default ModelPreviewPanel;