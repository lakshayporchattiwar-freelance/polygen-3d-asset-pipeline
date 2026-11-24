import React, { useState } from "react";
import ModelViewer from "./components/ModelViewer";
import PromptPanel from "./components/PromptPanel";
import ModelPreviewPanel from "./components/ModelPreviewPanel";
import ModelHistoryPanel from "./components/ModelHistoryPanel";
import "./App.css";

export default function App() {
  const [modelUrl, setModelUrl] = useState("/models/sample/model.obj");
  const [materialUrl, setMaterialUrl] = useState("/models/sample/model.mtl");

  const handleGenerate = (payload) => {
    console.log("Generate:", payload);
    setModelUrl("/models/sample/model.obj");
    setMaterialUrl("/models/sample/model.mtl");
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f5f5f5", color: "#333", fontFamily: "sans-serif" }}>
      <header style={{ padding: "1rem 2rem", background: "#fff", borderBottom: "1px solid #ddd" }}>
        <h1 style={{ margin: 0, color: "#7654E8" }}>PolyGen</h1>
        <p style={{ margin: "0.25rem 0 0", color: "#666", fontSize: "0.875rem" }}>
          Transforming Natural Language into Production-Ready 3D Assets
        </p>
      </header>
      <main style={{ display: "flex", gap: "1rem", padding: "1rem", flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 300px", minWidth: "280px" }}>
          <PromptPanel onGenerate={handleGenerate} />
          <ModelHistoryPanel />
        </div>
        <div style={{ flex: "2 1 400px", minWidth: "300px" }}>
          <ModelViewer
            modelUrl={modelUrl}
            materialUrl={materialUrl}
            autoRotate={false}
          />
        </div>
        <div style={{ flex: "1 1 300px", minWidth: "280px" }}>
          <ModelPreviewPanel
            modelUrl={modelUrl}
            materialUrl={materialUrl}
            modelName="Sample Model"
            format="OBJ"
            fileSize="Not available"
            downloadFileName="polygen-model.obj"
            autoRotate={false}
            showGrid={true}
          />
        </div>
      </main>
    </div>
  );
}