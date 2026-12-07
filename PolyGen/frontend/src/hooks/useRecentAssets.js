import { useState, useCallback } from "react";

const STORAGE_KEY = "polygen_recent_assets";
const MAX_ENTRIES = 12;

function safeGet(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    console.warn("Unable to save recent assets.");
    return false;
  }
}

export function useRecentAssets() {
  const [assets, setAssets] = useState(() => safeGet(STORAGE_KEY));

  const addAsset = useCallback((entry) => {
    if (!entry?.jobId) {
      console.warn("Cannot save an asset without a generation job ID.");
      return;
    }

    setAssets((previous) => {
      // Remove the old placeholder and prevent duplicate entries.
      const filtered = previous.filter(
        (asset) =>
          asset.jobId !== entry.jobId &&
          asset.assetId !== entry.assetId &&
          !(
            asset.title === "Generated asset (preview unavailable)" &&
            asset.previewAvailable === false
          )
      );

      const next = [entry, ...filtered].slice(0, MAX_ENTRIES);

      safeSet(STORAGE_KEY, next);

      return next;
    });
  }, []);

  const removeAsset = useCallback((jobId) => {
    setAssets((previous) => {
      const next = previous.filter(
        (asset) => asset.jobId !== jobId
      );

      safeSet(STORAGE_KEY, next);
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    setAssets([]);
    safeSet(STORAGE_KEY, []);
  }, []);

  const updateThumbnail = useCallback((jobId, thumbnail) => {
    setAssets((previous) => {
      const next = previous.map((asset) =>
        asset.jobId === jobId
          ? { ...asset, thumbnail }
          : asset
      );

      safeSet(STORAGE_KEY, next);
      return next;
    });
  }, []);

  return {
    assets,
    addAsset,
    removeAsset,
    clearAll,
    updateThumbnail,
  };
}
