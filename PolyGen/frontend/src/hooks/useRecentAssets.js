
import { useState, useCallback } from "react";

const STORAGE_KEY = "polygen_recent_assets";
const MAX_ENTRIES = 12;

function isValidAsset(asset) {
  return (
    asset &&
    typeof asset === "object" &&
    typeof asset.jobId === "string" &&
    asset.jobId.trim().length > 0
  );
}

function safeGet() {
  try {
    if (typeof window === "undefined") return [];

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const seen = new Set();

    return parsed
      .filter(isValidAsset)
      .filter((asset) => {
        if (seen.has(asset.jobId)) return false;
        seen.add(asset.jobId);
        return true;
      })
      .slice(0, MAX_ENTRIES);
  } catch {
    return [];
  }
}

function safeSet(value) {
  try {
    if (typeof window === "undefined") return false;

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(value)
    );

    return true;
  } catch (error) {
    console.warn("Unable to save recent assets:", error);
    return false;
  }
}

export function useRecentAssets() {
  const [assets, setAssets] = useState(safeGet);

  const addAsset = useCallback((entry) => {
    if (!isValidAsset(entry)) {
      console.warn("Cannot save an asset without a valid job ID.");
      return;
    }

    setAssets((previous) => {
      const next = [
        {
          ...entry,
          jobId: entry.jobId,
        },
        ...previous.filter(
          (asset) => asset.jobId !== entry.jobId
        ),
      ].slice(0, MAX_ENTRIES);

      safeSet(next);
      return next;
    });
  }, []);

  const updateAsset = useCallback((jobId, updates) => {
    if (!jobId || !updates || typeof updates !== "object") return;

    setAssets((previous) => {
      const next = previous.map((asset) =>
        asset.jobId === jobId
          ? { ...asset, ...updates, jobId: asset.jobId }
          : asset
      );

      safeSet(next);
      return next;
    });
  }, []);

  const removeAsset = useCallback((jobId) => {
    setAssets((previous) => {
      const next = previous.filter(
        (asset) => asset.jobId !== jobId
      );

      safeSet(next);
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    setAssets([]);
    safeSet([]);
  }, []);

  const updateThumbnail = useCallback((jobId, thumbnail) => {
    updateAsset(jobId, { thumbnail });
  }, [updateAsset]);

  return {
    assets,
    addAsset,
    updateAsset,
    removeAsset,
    clearAll,
    updateThumbnail,
  };
}
