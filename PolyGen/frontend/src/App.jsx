import React, { useState } from "react";
import ModelViewer from "./components/ModelViewer";
import "./App.css";

export default function App() {
  const [modelUrl, setModelUrl] = useState("/models/sample/model.obj");

  return (
    <div className="app">
      <header className="header">
        <h1>PolyGen</h1>
        <p>Transforming Natural Language into Production-Ready 3D Assets</p>
      </header>
      <main className="main">
        <div className="prompt-area">
          <h2>Describe your 3D model</h2>
          <textarea
            placeholder="Describe the 3D model you want to create..."
            rows={4}
            style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #ddd", fontSize: "1rem" }}
          />
          <button style={{ marginTop: "0.5rem", padding: "0.5rem 1.5rem", background: "#7654E8", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "1rem" }}>
            Generate 3D
          </button>
        </div>
        <div className="viewer-area">
          <ModelViewer modelUrl={modelUrl} />
        </div>
      </main>
    </div>
  );
}