import React, { useState, Suspense, lazy, Component } from "react";
import "./App.css";

// Error boundary to catch runtime errors
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error("Error caught by boundary:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "2rem", color: "red", background: "white" }}>
          <h1>Something went wrong</h1>
          <pre style={{ whiteSpace: "pre-wrap", fontSize: "12px" }}>
            {this.state.error?.toString()}
            {"\n"}
            {this.state.error?.stack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

// Lazy-load heavy components
const ModelViewer = lazy(() => import("./components/ModelViewer"));
const PromptPanel = lazy(() => import("./components/PromptPanel"));
const ModelPreviewPanel = lazy(() => import("./components/ModelPreviewPanel"));
const ModelHistoryPanel = lazy(() => import("./components/ModelHistoryPanel"));

function ViewerSkeleton() {
  return <div style={{ padding: "2rem", textAlign: "center" }}>Loading 3D viewer...</div>;
}

function PanelSkeleton() {
  return <div style={{ padding: "1rem" }}>Loading...</div>;
}

export default function App() {
  const [modelUrl, setModelUrl] = useState("/models/sample/model.obj");
  const [materialUrl, setMaterialUrl] = useState("/models/sample/model.mtl");

  return (
    <ErrorBoundary>
      <div className="app">
        <header className="app-header">
          <h1>PolyGen</h1>
          <p>Transforming Natural Language into Production-Ready 3D Assets</p>
        </header>
        <main className="app-main">
          <div className="app-sidebar">
            <Suspense fallback={<PanelSkeleton />}>
              <PromptPanel />
            </Suspense>
            <Suspense fallback={<PanelSkeleton />}>
              <ModelHistoryPanel />
            </Suspense>
          </div>
          <div className="app-viewer">
            <Suspense fallback={<ViewerSkeleton />}>
              <ModelViewer
                modelUrl={modelUrl}
                materialUrl={materialUrl}
                autoRotate={false}
              />
            </Suspense>
          </div>
          <div className="app-info">
            <Suspense fallback={<PanelSkeleton />}>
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
            </Suspense>
          </div>
        </main>
      </div>
    </ErrorBoundary>
  );
}