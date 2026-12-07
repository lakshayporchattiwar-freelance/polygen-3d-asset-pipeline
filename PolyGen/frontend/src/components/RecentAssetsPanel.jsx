
import React, { useState } from "react";

import {
  formatDate,
  formatFileSize,
} from "../utils/formatters";

import { getDownloadUrl } from "../api/client";

export default function RecentAssetsPanel({
  assets = [],
  onPreview,
}) {
  const [downloadingJobId, setDownloadingJobId] = useState(null);
  const [downloadError, setDownloadError] = useState("");

  // Download the GLB belonging to the selected generation job.
  const handleDownload = async (asset) => {
    if (!asset?.jobId || downloadingJobId !== null) {
      return;
    }

    setDownloadingJobId(asset.jobId);
    setDownloadError("");

    let objectUrl = null;

    try {
      const response = await fetch(
        getDownloadUrl(asset.jobId)
      );

      if (!response.ok) {
        throw new Error(
          `Download failed with status ${response.status}`
        );
      }

      const blob = await response.blob();

      if (!blob.size) {
        throw new Error(
          "The downloaded model file is empty."
        );
      }

      objectUrl = URL.createObjectURL(blob);

      const safeName = (asset.title || "polygen-model")
        .replace(/[<>:"/\\|?*]/g, "-")
        .replace(/\s+/g, "-")
        .slice(0, 70);

      const link = document.createElement("a");

      link.href = objectUrl;
      link.download = `${safeName}.glb`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error(
        "Recent asset download failed:",
        error
      );

      setDownloadError(
        error?.message ||
          "Unable to download this model."
      );
    } finally {
      if (objectUrl) {
        window.setTimeout(() => {
          URL.revokeObjectURL(objectUrl);
        }, 1000);
      }

      setDownloadingJobId(null);
    }
  };

  // Empty state.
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
          <div
            key={asset.jobId}
            className="asset-card"
          >
            {/* Model thumbnail */}
            <div className="asset-thumb">
              {asset.thumbnail ? (
                <img
                  src={asset.thumbnail}
                  alt={asset.title || "Generated 3D model"}
                  loading="lazy"
                />
              ) : (
                <div className="asset-thumb-placeholder">
                  3D
                </div>
              )}
            </div>

            {/* Asset information */}
            <div className="asset-info">
              <span className="asset-name">
                {asset.title || "Generated 3D model"}
              </span>

              <span className="asset-meta">
                {formatDate(asset.createdAt)} ·{" "}
                {asset.format || "GLB"}
              </span>

              {asset.fileSizeBytes != null && (
                <span className="asset-meta">
                  {formatFileSize(asset.fileSizeBytes)}
                </span>
              )}

              {asset.vertexCount != null && (
                <span className="asset-meta">
                  {asset.vertexCount.toLocaleString()} vertices
                </span>
              )}

              {asset.polygonCount != null && (
                <span className="asset-meta">
                  {asset.polygonCount.toLocaleString()} polygons
                </span>
              )}

              <span className="asset-meta">
                {asset.hasTexture
                  ? "Textured model"
                  : "No texture"}
              </span>
            </div>

            {/* Preview and download actions */}
            <div className="asset-actions">
              <button
                type="button"
                className="asset-action-btn"
                onClick={() => onPreview?.(asset)}
                disabled={!asset.jobId}
                aria-label={`Preview ${asset.title || "model"}`}
                title="Preview in Studio"
              >
                ↗
              </button>

              <button
                type="button"
                className="asset-action-btn"
                onClick={() => handleDownload(asset)}
                disabled={
                  !asset.jobId ||
                  downloadingJobId !== null
                }
                aria-label={`Download ${asset.title || "model"}`}
                title="Download GLB"
              >
                {downloadingJobId === asset.jobId
                  ? "..."
                  : "↓"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Download error */}
      {downloadError && (
        <p
          className="download-error"
          role="alert"
        >
          {downloadError}
        </p>
      )}
    </div>
  );
}
