import React, { useState, useCallback } from "react";
import * as THREE from "three";
import ModelViewer from "./ModelViewer";
import ModelInfoPanel from "./ModelInfoPanel";
import ModelDownloadButton from "./ModelDownloadButton";
import "./ModelPreviewPanel.css";

const ModelPreviewPanel = ({
  modelUrl = "",
  materialUrl = null,
  modelName = "Generated Model",
  format = "GLB",
  fileSize = "Not available",
  downloadFileName = "generated-asset.glb",
  onLoad,
  onRetry,
  onDownload,
  autoRotate = false,
  showGrid = true,
}) => {
  const [modelMeta, setModelMeta] = useState({
    dimensions: null,
    triangleCount: null,
  });

  const handleLoad = useCallback(
    (object) => {
      // Compute dimensions and triangle count from loaded geometry
      if (object) {
        const box = new THREE.Box3().setFromObject(object);
        const size = box.getSize(new THREE.Vector3());
        setModelMeta({
          dimensions: [size.x, size.y, size.z],
          triangleCount: countTriangles(object),
        });
      }
      if (onLoad) onLoad(object);
    },
    [onLoad]
  );

  return (
    <section className="model-preview-panel glass">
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
            materialUrl={materialUrl}
            onLoad={handleLoad}
            onRetry={onRetry}
            autoRotate={autoRotate}
          />
        </div>

        <aside className="model-preview-information">
          <ModelInfoPanel
            modelName={modelName}
            format={format}
            fileSize={fileSize}
            dimensions={modelMeta.dimensions}
            triangleCount={modelMeta.triangleCount}
            hasTexture={false}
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

// Helper: count triangles from a Three.js object
function countTriangles(object) {
  let count = 0;
  object.traverse((child) => {
    if (child.isMesh && child.geometry) {
      const geo = child.geometry;
      if (geo.index) {
        count += geo.index.count / 3;
      } else if (geo.attributes.position) {
        count += geo.attributes.position.count / 3;
      }
    }
  });
  return Math.round(count);
}

export default ModelPreviewPanel;