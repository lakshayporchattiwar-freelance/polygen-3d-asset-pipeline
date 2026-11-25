// src/hooks/useRecentAssets.js — device-local recent assets list
import { useState, useCallback, useEffect } from "react";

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
    return false;
  }
}

export function useRecentAssets() {
  const [assets, setAssets] = useState(() => safeGet(STORAGE_KEY));

  const addAsset = useCallback((entry) => {
    setAssets((prev) => {
      // Dedupe by jobId
      const filtered = prev.filter((a) => a.jobId !== entry.jobId);
      const next = [entry, ...filtered].slice(0, MAX_ENTRIES);
      safeSet(STORAGE_KEY, next);
      return next;
    });
  }, []);

  const removeAsset = useCallback((jobId) => {
    setAssets((prev) => {
      const next = prev.filter((a) => a.jobId !== jobId);
      safeSet(STORAGE_KEY, next);
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    setAssets([]);
    safeSet(STORAGE_KEY, []);
  }, []);

  const updateThumbnail = useCallback((jobId, thumbnail) => {
    setAssets((prev) => {
      const next = prev.map((a) =>
        a.jobId === jobId ? { ...a, thumbnail } : a
      );
      safeSet(STORAGE_KEY, next);
      return next;
    });
  }, []);

  return { assets, addAsset, removeAsset, clearAll, updateThumbnail };
}