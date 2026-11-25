import React from "react";
import { useRecentAssets } from "../hooks/useRecentAssets";
import { formatDate, formatFileSize } from "../utils/formatters";

export default function RecentAssetsPanel({ onPreview }) {
  const { assets } = useRecentAssets();

  if (assets.length === 0) {
    return (
      <div className="recent-assets glass-secondary">
        <div className="recent-header">
          <h3>Recent Assets</h3>
          <p>Your latest 3D creations</p>
        </div>
        <div className="recent-empty">
          <p>Your generated models will appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="recent-assets glass-secondary">
      <div className="recent-header">
        <h3>Recent Assets</h3>
        <p>Your latest 3D creations</p>
      </div>
      <div className="recent-cards">
        {assets.map((asset) => (
          <div key={asset.jobId} className="asset-card">
            <div className="asset-thumb">
              {asset.thumbnail ? (
                <img src={asset.thumbnail} alt={asset.title} loading="lazy" />
              ) : (
                <div className="asset-thumb-placeholder">3D</div>
              )}
            </div>
            <div className="asset-info">
              <span className="asset-name">{asset.title}</span>
              <span className="asset-meta">
                {formatDate(asset.createdAt)} • {asset.format || "GLB"}
              </span>
            </div>
            <div className="asset-actions">
              <button
                className="asset-action-btn"
                onClick={() => onPreview && onPreview(asset)}
                aria-label={`Preview ${asset.title}`}
                title="Preview"
              >
                👁
              </button>
              <button
                className="asset-action-btn"
                onClick={() => {}}
                aria-label={`Download ${asset.title}`}
                title="Download"
              >
                ↓
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}