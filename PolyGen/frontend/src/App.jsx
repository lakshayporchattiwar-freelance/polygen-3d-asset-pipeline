import React, { useState, Suspense, lazy } from "react";
import "./App.css";

// Lazy-load heavy components for code splitting
const ModelViewer = lazy(() => import("./components/ModelViewer"));
const PromptPanel = lazy(() => import("./components/PromptPanel"));
const ModelPreviewPanel = lazy(() => import("./components/ModelPreviewPanel"));
const ModelHistoryPanel = lazy(() => import("./components/ModelHistoryPanel"));

// Lightweight loading skeleton for viewer
function ViewerSkeleton() {
  return (
    <div className="viewer-skeleton">
      <div className="skeleton-spinner"></div>
      <p>Loading 3D viewer...</p>
    </div>
  );
}

// Lightweight loading skeleton for panels
function PanelSkeleton() {
  return (
    <div className="panel-skeleton">
      <div className="skeleton-line"></div>
      <div className="skeleton-line short"></div>
      <div className="skeleton-line"></div>
    </div>
  );
}

export default function App() {
  const [modelUrl, setModelUrl] = useState("/models/sample/model.obj");
  const [materialUrl, setMaterialUrl] = useState("/models/sample/model.mtl");

  const handleGenerate = (payload) => {
    console.log("Generate requested:", payload);
    setModelUrl("/models/sample/model.obj");
    setMaterialUrl("/models/sample/model.mtl");
  };

  return (
    <div className="app">
      <a href="#main-content" className="skip-link">Skip to main content</a>

      {/* Decorative background shapes */}
      <div className="bg-shapes" aria-hidden="true">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
      </div>

      {/* Top Navigation */}
      <nav className="glass-nav" role="navigation" aria-label="Main navigation">
        <div className="nav-brand">
          <span className="nav-logo">PolyGen</span>
          <span className="nav-badge">AI-Powered 3D Generation</span>
        </div>
        <div className="nav-links">
          <a href="#studio" className="nav-link active" aria-current="page">Studio</a>
          <a href="#assets" className="nav-link">My Assets</a>
        </div>
      </nav>

      <main id="main-content" className="app-main">
        {/* Hero */}
        <section className="hero-section">
          <h1>Turn Your Imagination Into <span className="gradient-text">3D</span></h1>
          <p>Transform simple text prompts into stunning 3D assets with the power of AI.</p>
        </section>

        {/* Studio Workspace */}
        <section className="studio-workspace">
          <div className="workspace-prompt glass">
            <Suspense fallback={<PanelSkeleton />}>
              <PromptPanel onGenerate={handleGenerate} />
            </Suspense>
          </div>

          <div className="workspace-viewer glass">
            <div className="viewer-header">
              <span>3D VIEWER</span>
            </div>
            <div className="viewer-canvas">
              <Suspense fallback={<ViewerSkeleton />}>
                <ModelViewer
                  modelUrl={modelUrl}
                  materialUrl={materialUrl}
                  autoRotate={false}
                />
              </Suspense>
            </div>
          </div>

          <div className="workspace-info glass">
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
        </section>

        {/* Recent Assets */}
        <section className="recent-assets">
          <div className="section-header">
            <h2>Recent Assets</h2>
            <p>Your latest 3D creations</p>
          </div>
          <Suspense fallback={<PanelSkeleton />}>
            <ModelHistoryPanel />
          </Suspense>
        </section>
      </main>
    </div>
  );
}