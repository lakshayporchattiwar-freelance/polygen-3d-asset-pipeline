import React, { useState } from "react";
import ModelViewer from "./components/ModelViewer";
import PromptPanel from "./components/PromptPanel";
import ModelPreviewPanel from "./components/ModelPreviewPanel";
import ModelHistoryPanel from "./components/ModelHistoryPanel";
import "./App.css";

export default function App() {
  const [modelUrl, setModelUrl] = useState("/models/sample/model.obj");
  const [materialUrl, setMaterialUrl] = useState("/models/sample/model.mtl");

  return (
    <div className="app">
      <header className="app-header">
        <h1>PolyGen</h1>
        <p>Transforming Natural Language into Production-Ready 3D Assets</p>
      </header>
      <main className="app-main">
        <div className="app-sidebar">
          <PromptPanel />
          <ModelHistoryPanel />
        </div>
        <div className="app-viewer">
          <ModelPreviewPanel
            modelUrl={modelUrl}
            materialUrl={materialUrl}
            modelName="Sample Model"
            format="OBJ"
            downloadFileName="polygen-model.obj"
            autoRotate={false}
            showGrid={true}
          />
        </div>
      </main>
    </div>
  );
}