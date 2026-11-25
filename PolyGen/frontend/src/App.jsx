import React from "react";
import GlassPanel from "./components/GlassPanel";
import AmbientBackground from "./components/AmbientBackground";
import "./App.css";

export default function App() {
  return (
    <>
      <AmbientBackground />
      <div style={{ position: "relative", zIndex: 1, minHeight: "100vh", padding: "2rem" }}>
        <h1 style={{ color: "var(--primary)", marginBottom: "1rem" }}>PolyGen</h1>
        <p style={{ color: "var(--text-2)", marginBottom: "2rem" }}>
          Transforming Natural Language into Production-Ready 3D Assets
        </p>
        <GlassPanel variant="primary" style={{ padding: "2rem", maxWidth: "600px" }}>
          <h2 style={{ marginBottom: "1rem" }}>Design System Ready</h2>
          <p>Phase 1: Foundation and Design System — Complete</p>
          <p style={{ marginTop: "0.5rem", fontSize: "0.875rem", color: "var(--text-2)" }}>
            Glass panels, design tokens, ambient background, and base components are ready.
          </p>
        </GlassPanel>
      </div>
    </>
  );
}