// src/hooks/useGeneration.js — state machine for generation jobs (Phase 3)
import { useState, useCallback, useRef, useEffect } from "react";
import { createGeneration, getGeneration } from "../api/client";

const POLL_INTERVAL_INITIAL = 2000;
const POLL_INTERVAL_SLOW = 5000;
const SLOW_AFTER_MS = 30000;
const MAX_POLL_MS = 15 * 60 * 1000; // 15 minutes

export function useGeneration() {
  const [state, setState] = useState({
    status: "idle", // idle, submitting, active, completed, failed
    progress: null,
    stageMessage: null,
    jobId: null,
    result: null,
    error: null,
    prompt: "",
    quality: "standard",
  });

  const abortRef = useRef(null);
  const pollTimerRef = useRef(null);
  const startTimeRef = useRef(null);

  const cleanup = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (pollTimerRef.current) {
      clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const poll = useCallback(async (jobId) => {
    if (!jobId) return;

    const controller = new AbortController();
    abortRef.current = controller;

    const elapsed = Date.now() - (startTimeRef.current || Date.now());
    const interval = elapsed > SLOW_AFTER_MS ? POLL_INTERVAL_SLOW : POLL_INTERVAL_INITIAL;

    // Check timeout
    if (elapsed > MAX_POLL_MS) {
      setState((s) => ({
        ...s,
        status: "failed",
        error: { code: "TIMEOUT", message: "Generation timed out. Please try again." },
      }));
      return;
    }

    // Pause if tab hidden
    if (document.hidden) {
      pollTimerRef.current = setTimeout(() => poll(jobId), interval);
      return;
    }

    const res = await getGeneration(jobId, controller.signal);
    if (controller.signal.aborted) return;

    if (!res.ok) {
      setState((s) => ({
        ...s,
        status: "failed",
        error: res.error,
      }));
      return;
    }

    const data = res.data;
    const terminal = data.status === "completed" || data.status === "failed";

    setState((s) => ({
      ...s,
      status: terminal ? data.status : "active",
      progress: data.progress ?? null,
      stageMessage: data.stage_message ?? null,
      result: data.result ?? null,
      error: data.error ?? null,
    }));

    if (!terminal) {
      pollTimerRef.current = setTimeout(() => poll(jobId), interval);
    }
  }, []);

  const submit = useCallback(async (prompt, quality) => {
    // Ignore double clicks
    if (state.status === "submitting" || state.status === "active") return;

    cleanup();
    setState({
      status: "submitting",
      progress: null,
      stageMessage: "Submitting...",
      jobId: null,
      result: null,
      error: null,
      prompt,
      quality,
    });

    const res = await createGeneration(prompt, quality);
    if (!res.ok) {
      setState((s) => ({
        ...s,
        status: "failed",
        error: res.error,
      }));
      return;
    }

    const jobId = res.data.job_id;
    startTimeRef.current = Date.now();
    setState((s) => ({
      ...s,
      status: "active",
      jobId,
      stageMessage: "Queued",
    }));

    // Start polling
    poll(jobId);
  }, [state.status, cleanup, poll]);

  const reset = useCallback(() => {
    cleanup();
    setState({
      status: "idle",
      progress: null,
      stageMessage: null,
      jobId: null,
      result: null,
      error: null,
      prompt: "",
      quality: "standard",
    });
  }, [cleanup]);

  // Cleanup on unmount
  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  // Handle tab visibility changes
  useEffect(() => {
    const handleVisibility = () => {
      if (!document.hidden && state.jobId && state.status === "active") {
        // Resume polling when tab becomes visible
        if (pollTimerRef.current) {
          clearTimeout(pollTimerRef.current);
          pollTimerRef.current = null;
        }
        poll(state.jobId);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [state.jobId, state.status, poll]);

  return { ...state, submit, reset };
}