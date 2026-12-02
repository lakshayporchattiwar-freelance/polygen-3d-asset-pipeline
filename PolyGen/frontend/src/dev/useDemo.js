import { useMemo } from "react";
import { demoFixtures } from "./demoFixtures";

const VALID_MODES = [
  "completed",
  "processing",
  "queued",
  "failed",
  "empty",
];

export default function useDemo() {
  return useMemo(() => {
    if (!import.meta.env.DEV || !demoFixtures) {
      return {
        enabled: false,
        mode: null,
        model: null,
        recentAssets: [],
      };
    }

    const params = new URLSearchParams(window.location.search);
    const requestedMode = params.get("demo");

    if (requestedMode === null) {
      return {
        enabled: false,
        mode: null,
        model: null,
        recentAssets: [],
      };
    }

    const mode = VALID_MODES.includes(requestedMode)
      ? requestedMode
      : "completed";

    if (mode === "empty") {
      return {
        enabled: true,
        mode,
        model: null,
        recentAssets: [],
      };
    }

    return {
      enabled: true,
      mode,
      model: demoFixtures.statuses[mode],
      recentAssets: demoFixtures.recentAssets,
    };
  }, []);
}
