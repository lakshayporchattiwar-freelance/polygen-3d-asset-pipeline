// src/hooks/usePerfTier.js
// Phase 6: responsive, capability-based performance tier.

import { useState, useEffect } from "react";

export function usePerfTier() {
  const [tier, setTier] = useState("full");

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const coarsePointer = window.matchMedia("(pointer: coarse)");
    const connection = navigator.connection;

    const updateTier = () => {
      // Development-only manual override.
      if (import.meta.env.DEV) {
        const params = new URLSearchParams(window.location.search);
        const override = params.get("perf");

        if (override === "lite" || override === "full") {
          setTier(override);
          document.documentElement.setAttribute("data-perf", override);
          return;
        }
      }

      const isNarrow = window.innerWidth < 768;
      const deviceMemory = navigator.deviceMemory || 8;
      const hardwareConcurrency = navigator.hardwareConcurrency || 8;
      const saveData = connection?.saveData || false;

      const isLite =
        reducedMotion.matches ||
        coarsePointer.matches ||
        isNarrow ||
        deviceMemory <= 4 ||
        hardwareConcurrency <= 4 ||
        saveData;

      const nextTier = isLite ? "lite" : "full";

      setTier(nextTier);
      document.documentElement.setAttribute("data-perf", nextTier);
    };

    updateTier();

    // Re-evaluate when device or accessibility conditions change.
    window.addEventListener("resize", updateTier);
    reducedMotion.addEventListener("change", updateTier);
    coarsePointer.addEventListener("change", updateTier);
    connection?.addEventListener?.("change", updateTier);

    return () => {
      window.removeEventListener("resize", updateTier);
      reducedMotion.removeEventListener("change", updateTier);
      coarsePointer.removeEventListener("change", updateTier);
      connection?.removeEventListener?.("change", updateTier);
    };
  }, []);

  return tier;
}
