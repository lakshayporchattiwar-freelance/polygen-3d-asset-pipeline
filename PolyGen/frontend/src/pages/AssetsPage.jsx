import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRecentAssets } from "../hooks/useRecentAssets";
import { formatDate, formatFileSize } from "../utils/formatters";
import { getDownloadUrl } from "../api/client";
import "./AssetsPage.css";

function AssetCard({ asset, onPreview, onRemove }) {
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  const handleDownload = async () => {
    if (!asset?.jobId) return;

    setDownloading(true);
    setDownloadError("");

    try {
      const response = await fetch(getDownloadUrl(asset.jobId));

      if (!response.ok) {
        throw new Error(`Download failed (${response.status})`);
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = objectUrl;
      anchor.download = `${(asset.title || "polygen-asset").replace(
        /[^\w-]+/g,
        "_"
      )}.glb`;

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      URL.revokeObjectURL(objectUrl);
    } catch (error) {
      setDownloadError(
        error.message || "Unable to download this asset."
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <article className="asset-card">
      <button
        className="asset-preview"
        type="button"
        onClick={() => onPreview(asset)}
        aria-label={`Preview ${asset.title || "asset"}`}
      >
        {asset.thumbnail ? (
          <img
            src={asset.thumbnail}
            alt={`${asset.title || "3D asset"} thumbnail`}
          />
        ) : (
          <span className="asset-placeholder" aria-hidden="true">
            <span>◇</span>
            <small>3D MODEL</small>
          </span>
        )}

        <span className="asset-format">
          {(asset.format || "GLB").toUpperCase()}
        </span>
      </button>

      <div className="asset-card-body">
        <div className="asset-card-heading">
          <h2 title={asset.title || asset.prompt || "Generated asset"}>
            {asset.title || asset.prompt || "Generated asset"}
          </h2>

          <span className={`asset-status ${asset.status || "completed"}`}>
            {asset.status || "completed"}
          </span>
        </div>

        {asset.prompt && asset.title && (
          <p className="asset-prompt">{asset.prompt}</p>
        )}

        <div className="asset-meta">
          <span>
            {formatDate(asset.createdAt || asset.completedAt)}
          </span>
          <span>
            {formatFileSize(asset.fileSize || asset.sizeBytes)}
          </span>
        </div>

        <div className="asset-stats">
          {asset.vertexCount != null && (
            <span>
              {Number(asset.vertexCount).toLocaleString()} vertices
            </span>
          )}

          {asset.polygonCount != null && (
            <span>
              {Number(asset.polygonCount).toLocaleString()} polygons
            </span>
          )}

          {asset.hasTexture != null && (
            <span>
              {asset.hasTexture ? "Textured" : "No texture"}
            </span>
          )}
        </div>

        <div className="asset-actions">
          <button
            type="button"
            className="asset-button primary"
            onClick={() => onPreview(asset)}
          >
            Preview in Studio
          </button>

          <button
            type="button"
            className="asset-button"
            onClick={handleDownload}
            disabled={downloading}
          >
            {downloading ? "Downloading…" : "Download"}
          </button>

          <button
            type="button"
            className="asset-remove"
            onClick={() => onRemove(asset)}
            aria-label="Remove from My Assets"
          >
            Remove
          </button>
        </div>

        {downloadError && (
          <p className="asset-error" role="alert">
            {downloadError}
          </p>
        )}
      </div>
    </article>
  );
}

export default function AssetsPage() {
  const navigate = useNavigate();

  const {
    assets = [],
    removeAsset,
    clearAll,
  } = useRecentAssets();

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");

  const visibleAssets = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = assets.filter((asset) => {
      const haystack = [
        asset.title,
        asset.prompt,
        asset.format,
        asset.jobId,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return !query || haystack.includes(query);
    });

    return filtered.sort((a, b) => {
      if (sort === "oldest") {
        return (
          new Date(a.createdAt || 0) -
          new Date(b.createdAt || 0)
        );
      }

      if (sort === "name") {
        return String(a.title || a.prompt || "").localeCompare(
          String(b.title || b.prompt || "")
        );
      }

      if (sort === "largest") {
        return (
          Number(b.fileSize || b.sizeBytes || 0) -
          Number(a.fileSize || a.sizeBytes || 0)
        );
      }

      return (
        new Date(b.createdAt || b.completedAt || 0) -
        new Date(a.createdAt || a.completedAt || 0)
      );
    });
  }, [assets, search, sort]);

  const previewAsset = (asset) => {
    navigate(
      `/studio?jobId=${encodeURIComponent(asset.jobId)}`
    );
  };

  const removeOne = (asset) => {
    const label = asset.title || asset.prompt || "this asset";

    if (
      window.confirm(
        `Remove ${label} from My Assets? This only removes its local listing.`
      )
    ) {
      removeAsset?.(asset.jobId);
    }
  };

  const removeAll = () => {
    if (
      window.confirm(
        "Clear all saved asset listings from this device? This does not delete generated files from the backend."
      )
    ) {
      clearAll?.();
    }
  };

  return (
    <main className="assets-page">
      <header className="assets-header">
        <div>
          <p className="assets-eyebrow">YOUR LIBRARY</p>
          <h1>My Assets</h1>
          <p className="assets-subtitle">
            Your generated 3D assets, saved on this device.
          </p>
        </div>

        <button
          className="asset-button primary create-asset-button"
          type="button"
          onClick={() => navigate("/studio")}
        >
          ＋ Create New
        </button>
      </header>

      <section
        className="assets-toolbar"
        aria-label="Asset filters"
      >
        <label className="assets-search">
          <span aria-hidden="true">⌕</span>

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, prompt, or format…"
          />
        </label>

        <label className="assets-sort">
          <span>Sort by</span>

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name A–Z</option>
            <option value="largest">Largest file</option>
          </select>
        </label>

        <span className="assets-count">
          {visibleAssets.length} of {assets.length} assets
        </span>

        {assets.length > 0 && (
          <button
            className="assets-clear"
            type="button"
            onClick={removeAll}
          >
            Clear all
          </button>
        )}
      </section>

      {visibleAssets.length > 0 ? (
        <section
          className="assets-grid"
          aria-label="Saved assets"
        >
          {visibleAssets.map((asset) => (
            <AssetCard
              key={asset.jobId}
              asset={asset}
              onPreview={previewAsset}
              onRemove={removeOne}
            />
          ))}
        </section>
      ) : assets.length > 0 ? (
        <section className="assets-empty">
          <div className="assets-empty-icon">⌕</div>
          <h2>No matching assets</h2>
          <p>Try a different search term.</p>

          <button
            className="asset-button"
            type="button"
            onClick={() => setSearch("")}
          >
            Clear search
          </button>
        </section>
      ) : (
        <section className="assets-empty">
          <div className="assets-empty-icon">◇</div>
          <h2>Your library is empty</h2>
          <p>
            Generate a 3D model in Studio. Completed generations
            will appear here automatically.
          </p>

          <button
            className="asset-button primary"
            type="button"
            onClick={() => navigate("/studio")}
          >
            Create your first asset
          </button>
        </section>
      )}
    </main>
  );
}
