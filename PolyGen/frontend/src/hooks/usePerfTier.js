// src/hooks/usePerfTier.js — capability-based performance tier
import { useState, useEffect } from "react";

export function usePerfTier() {
  const [tier, setTier] = useState("full");

  useEffect(() => {
    // Check URL override in dev mode
    if (import.meta.env.DEV) {
      const params = new URLSearchParams(window.location.search);
      const override = params.get("perf");
      if (override === "lite" || override === "full") {
        setTier(override);
        document.documentElement.setAttribute("data-perf", override);
        return;
      }
    }

    // Feature detection
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isNarrow = window.innerWidth < 768;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const deviceMemory = navigator.deviceMemory || 8;
    const hardwareConcurrency = navigator.hardwareConcurrency || 8;
    const saveData = navigator.connection?.saveData || false;

    const isLite =
      prefersReducedMotion ||
      isNarrow ||
      isCoarse ||
      deviceMemory <= 4 ||
      hardwareConcurrency <= 4 ||
      saveData;

    const t = isLite ? "lite" : "full";
    setTier(t);
    document.documentElement.setAttribute("data-perf", t);
  }, []);

  return tier;
}