
import { useState, useCallback, useRef, useEffect } from "react";
import { createGeneration, getGeneration } from "../api/client";
import useDemo from "../dev/useDemo";

const POLL_FAST_MS = 2000;
const POLL_SLOW_MS = 5000;
const SLOW_AFTER_MS = 30000;

// Shap-E CPU inference can take several hours.
const MAX_POLL_MS = 12 * 60 * 60 * 1000;

const MAX_TRANSIENT_ERRORS = 5;

const ACTIVE_STATUSES = ["queued", "processing", "optimizing"];

const STORAGE_KEY = "polygen_active_generation_v1";

const initialState = {
  status: "idle",
  progress: null,
  stageMessage: null,
  jobId: null,
  result: null,
  error: null,
  prompt: "",
  quality: "standard",
};

function readSavedJob() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveJob(job) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(job));
  } catch {
    // Storage may be unavailable.
  }
}

function clearSavedJob() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export function useGeneration() {
  const demo = useDemo();

  const [state, setState] = useState(() => {
    if (demo.enabled) {
      if (demo.mode === "empty") {
        return initialState;
      }

      const fixture = demo.model || {};

      return {
        ...initialState,
        status: fixture.status || demo.mode,
        progress: fixture.progress ?? null,
        stageMessage: fixture.stageMessage || "Demo preview",
        result:
          demo.mode === "completed"
            ? {
                demo: true,
                asset_id: fixture.id,
                file_format: fixture.format,
                file_size_bytes: null,
                polygon_count: null,
                vertex_count: null,
                has_texture: null,
              }
            : null,
        error: fixture.error || null,
        prompt: "Demo prompt preview",
        demo: true,
      };
    }

    // Recover a generation requested through the URL.
    const requestedJobId = new URLSearchParams(
      window.location.search
    ).get("jobId");

    if (requestedJobId) {
      return {
        ...initialState,
        status: "queued",
        jobId: requestedJobId,
        stageMessage: "Restoring generation...",
      };
    }

    // Restore saved active or completed jobs.
    const saved = readSavedJob();

    if (
      saved?.jobId &&
      (
        ACTIVE_STATUSES.includes(saved.status) ||
        saved.status === "completed"
      )
    ) {
      return {
        ...initialState,
        ...saved,
      };
    }

    return initialState;
  });

  const abortRef = useRef(null);
  const timerRef = useRef(null);
  const startedAtRef = useRef(null);
  const requestIdRef = useRef(0);
  const submittingRef = useRef(false);
  const transientErrorsRef = useRef(0);

  const cleanup = useCallback(() => {
    requestIdRef.current += 1;

    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }

    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const poll = useCallback(
    async (jobId, requestId) => {
      if (!jobId || requestId !== requestIdRef.current) {
        return;
      }

      if (document.hidden) {
        timerRef.current = setTimeout(
          () => poll(jobId, requestId),
          POLL_FAST_MS
        );
        return;
      }

      const elapsed =
        Date.now() - (startedAtRef.current || Date.now());

      if (elapsed >= MAX_POLL_MS) {
        clearSavedJob();

        setState((s) => ({
          ...s,
          status: "failed",
          error: {
            code: "TIMEOUT",
            message:
              "Generation timed out after 12 hours. " +
              "The backend job may still need checking.",
          },
        }));

        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;

      const response = await getGeneration(
        jobId,
        controller.signal
      );

      if (
        controller.signal.aborted ||
        requestId !== requestIdRef.current
      ) {
        return;
      }

      if (!response.ok) {
        if (response.aborted) {
          return;
        }

        transientErrorsRef.current += 1;

        if (
          transientErrorsRef.current >
          MAX_TRANSIENT_ERRORS
        ) {
          clearSavedJob();

          setState((s) => ({
            ...s,
            status: "failed",
            error: {
              ...response.error,
              message:
                `${response.error.message} ` +
                "Polling stopped after repeated connection errors.",
            },
          }));

          return;
        }

        setState((s) => ({
          ...s,
          stageMessage:
            "Connection interrupted. Retrying status check...",
        }));

        timerRef.current = setTimeout(
          () => poll(jobId, requestId),
          Math.min(
            10000,
            POLL_FAST_MS * transientErrorsRef.current
          )
        );

        return;
      }

      transientErrorsRef.current = 0;

      const data = response.data || {};

      const status =
        ACTIVE_STATUSES.includes(data.status) ||
        ["completed", "failed"].includes(data.status)
          ? data.status
          : "processing";

      const next = {
        status,
        progress: data.progress ?? null,
        stageMessage: data.stage_message ?? null,

        result: data.result
          ? {
              ...data.result,
              job_id: jobId,
              prompt: data.prompt || state.prompt,
              completed_at: data.completed_at || null,
            }
          : null,

        error: data.error ?? null,
        prompt: data.prompt || state.prompt,
        quality: data.quality || state.quality,
      };

      setState((s) => ({
        ...s,
        ...next,
      }));

      // Preserve completed results so they can be restored
      // after refreshing the browser.
      if (
        status === "completed" ||
        status === "failed"
      ) {
        saveJob({
          jobId,
          status,
          prompt: data.prompt || state.prompt,
          quality: data.quality || state.quality,
          result: next.result,
          error: next.error,
          progress: next.progress,
          stageMessage: next.stageMessage,
          startedAt: startedAtRef.current,
        });

        return;
      }

      // Continue saving active jobs.
      saveJob({
        jobId,
        status,
        prompt: state.prompt,
        quality: state.quality,
        startedAt: startedAtRef.current,
      });

      const delay =
        elapsed >= SLOW_AFTER_MS
          ? POLL_SLOW_MS
          : POLL_FAST_MS;

      timerRef.current = setTimeout(
        () => poll(jobId, requestId),
        delay
      );
    },
    [state.prompt, state.quality]
  );

  const submit = useCallback(
    async (prompt, quality = "standard") => {
      if (
        submittingRef.current ||
        ACTIVE_STATUSES.includes(state.status) ||
        state.status === "submitting"
      ) {
        return;
      }

      cleanup();

      submittingRef.current = true;
      transientErrorsRef.current = 0;

      setState({
        ...initialState,
        status: "submitting",
        stageMessage: "Submitting prompt...",
        prompt,
        quality,
      });

      if (demo.enabled) {
        submittingRef.current = false;

        const mode =
          demo.mode === "empty"
            ? "queued"
            : demo.mode;

        const fixture =
          demo.model || demoFixturesFallback(mode);

        setState((s) => ({
          ...s,
          status: fixture.status || mode,
          progress: fixture.progress ?? null,
          stageMessage:
            fixture.stageMessage ||
            "Development demo preview",
          error: fixture.error || null,
          result:
            mode === "completed"
              ? {
                  demo: true,
                  asset_id: fixture.id,
                  file_format: "glb",
                }
              : null,
          demo: true,
        }));

        return;
      }

      try {
        const response = await createGeneration(
          prompt,
          quality
        );

        if (!response.ok) {
          setState((s) => ({
            ...s,
            status: "failed",
            error: response.error,
          }));

          return;
        }

        const jobId = response.data?.job_id;

        if (!jobId) {
          setState((s) => ({
            ...s,
            status: "failed",
            error: {
              code: "INVALID_RESPONSE",
              message:
                "The server did not return a generation job ID.",
            },
          }));

          return;
        }

        startedAtRef.current = Date.now();

        setState((s) => ({
          ...s,
          status: "queued",
          jobId,
          progress: null,
          stageMessage:
            response.data.message || "Waiting in queue",
        }));

        saveJob({
          jobId,
          status: "queued",
          prompt,
          quality,
          startedAt: startedAtRef.current,
        });

        // The jobId effect starts polling.
      } catch (err) {
        setState((s) => ({
          ...s,
          status: "failed",
          error: {
            code: "UNKNOWN_ERROR",
            message:
              err?.message ||
              "Unable to submit generation.",
          },
        }));
      } finally {
        submittingRef.current = false;
      }
    },
    [state.status, cleanup, demo]
  );

  const reset = useCallback(() => {
    cleanup();
    clearSavedJob();

    submittingRef.current = false;
    transientErrorsRef.current = 0;
    startedAtRef.current = null;

    setState(initialState);
  }, [cleanup]);

  // Start or resume polling when a job ID becomes available.
  useEffect(() => {
    if (
      demo.enabled ||
      !state.jobId ||
      !ACTIVE_STATUSES.includes(state.status)
    ) {
      return;
    }

    const saved = readSavedJob();

    startedAtRef.current =
      saved?.jobId === state.jobId && saved?.startedAt
        ? saved.startedAt
        : Date.now();

    const requestId = requestIdRef.current;

    poll(state.jobId, requestId);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  // Resume only on initial mount / job identity change.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.jobId]);

  // Resume polling when the browser tab becomes visible.
  useEffect(() => {
    if (demo.enabled) {
      return undefined;
    }

    const onVisibility = () => {
      if (
        !document.hidden &&
        state.jobId &&
        ACTIVE_STATUSES.includes(state.status)
      ) {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }

        if (abortRef.current) {
          abortRef.current.abort();
        }

        poll(state.jobId, requestIdRef.current);
      }
    };

    document.addEventListener(
      "visibilitychange",
      onVisibility
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        onVisibility
      );
    };
  }, [
    demo.enabled,
    state.jobId,
    state.status,
    poll,
  ]);

  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  return {
    ...state,
    submit,
    reset,
    demoEnabled: demo.enabled,
    demoMode: demo.mode,
  };
}

function demoFixturesFallback(mode) {
  const map = {
    queued: {
      status: "queued",
      progress: 0,
      stageMessage: "Waiting in queue",
    },

    processing: {
      status: "processing",
      progress: 62,
      stageMessage: "Optimizing geometry",
    },

    completed: {
      status: "completed",
      progress: 100,
      stageMessage: "Demo generation completed",
      id: "demo-result",
    },

    failed: {
      status: "failed",
      progress: null,
      stageMessage: "Demo generation failed",
      error: {
        code: "DEMO_ERROR",
        message:
          "Sample failure state. No API request was made.",
      },
    },
  };

  return map[mode] || map.queued;
}
