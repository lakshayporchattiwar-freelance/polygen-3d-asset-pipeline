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

  const handleDownload = async (asset) => {
    if (!asset?.jobId) return;

    setDownloadingJobId(asset.jobId);
    setDownloadError("");

    try {
      const response = await fetch(getDownloadUrl(asset.jobId));

      if (!response.ok) {
        throw new Error(`Download failed (${response.status})`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download = `${(asset.title || "polygen-asset").replace(
        /[^\w-]+/g,
        "_"
      )}.glb`;

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      URL.revokeObjectURL(url);
    } catch (error) {
      setDownloadError(
        error.message || "Unable to download asset."
      );
    } finally {
      setDownloadingJobId(null);
    }
  };

  return (
    <section className="recent-assets-panel">
      <div className="recent-assets-heading">
        <div>
          <h2>Recent Assets</h2>
          <p>Your latest 3D creations</p>
        </div>
      </div>

      {assets.length === 0 ? (
        <p className="recent-assets-empty">
          Your completed generations will appear here.
        </p>
      ) : (
        <div className="recent-assets-list">
          {assets.slice(0, 5).map((asset) => (
            <article
              className="recent-asset-item"
              key={asset.jobId}
            >
              <button
                className="recent-asset-preview"
                type="button"
                onClick={() => onPreview?.(asset)}
                aria-label={`Preview ${asset.title || "asset"}`}
              >
                {asset.thumbnail ? (
                  <img src={asset.thumbnail} alt="" />
                ) : (
                  <span aria-hidden="true">◇</span>
                )}
              </button>

              <div className="recent-asset-info">
                <button
                  className="recent-asset-title"
                  type="button"
                  onClick={() => onPreview?.(asset)}
                >
                  {asset.title ||
                    asset.prompt ||
                    "Generated 3D asset"}
                </button>

                <p>
                  {formatDate(
                    asset.createdAt || asset.completedAt
                  )}
                  {" · "}
                  {formatFileSize(
                    asset.fileSize || asset.sizeBytes
                  )}
                </p>

                <p>
                  {asset.vertexCount != null
                    ? `${Number(
                        asset.vertexCount
                      ).toLocaleString()} vertices`
                    : "Vertex count unavailable"}
                  {" · "}
                  {asset.polygonCount != null
                    ? `${Number(
                        asset.polygonCount
                      ).toLocaleString()} polygons`
                    : "Polygon count unavailable"}
                </p>
              </div>

              <button
                className="recent-asset-download"
                type="button"
                onClick={() => handleDownload(asset)}
                disabled={downloadingJobId === asset.jobId}
                aria-label="Download asset"
              >
                {downloadingJobId === asset.jobId ? "…" : "↓"}
              </button>
            </article>
          ))}
        </div>
      )}

      {downloadError && (
        <p className="recent-assets-error" role="alert">
          {downloadError}
        </p>
      )}
    </section>
  );
}
