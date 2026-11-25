import React from "react";

export default function AmbientBackground() {
  return (
    <div className="ambient-bg" aria-hidden="true" style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: -1, overflow: "hidden" }}>
      {/* Gradient base */}
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse at 20% 50%, rgba(118,84,232,0.08) 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, rgba(54,191,209,0.06) 0%, transparent 50%), radial-gradient(ellipse at 50% 80%, rgba(167,139,250,0.05) 0%, transparent 50%)"
      }} />
      {/* Floating shapes */}
      <div className="floating-shape" style={{ width: 200, height: 200, background: "radial-gradient(circle, #7654E8, transparent)", top: "10%", right: "5%", animation: "float 12s ease-in-out infinite" }} />
      <div className="floating-shape" style={{ width: 150, height: 150, background: "radial-gradient(circle, #36BFD1, transparent)", bottom: "20%", left: "3%", animation: "float 15s ease-in-out 2s infinite" }} />
      <div className="floating-shape" style={{ width: 120, height: 120, background: "radial-gradient(circle, #A78BFA, transparent)", top: "60%", right: "15%", animation: "float 10s ease-in-out 4s infinite" }} />
    </div>
  );
}