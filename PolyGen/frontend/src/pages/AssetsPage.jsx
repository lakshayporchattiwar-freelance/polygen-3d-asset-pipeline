import React from "react";

export default function AssetsPage() {
  return (
    <div className="page-content">
      <h1>My Assets</h1>
      <p>Your generated 3D assets will appear here.</p>
      <p style={{ color: "var(--text-3)", fontSize: "0.875rem", marginTop: "1rem" }}>
        This page requires backend integration (job history endpoint).
      </p>
    </div>
  );
}