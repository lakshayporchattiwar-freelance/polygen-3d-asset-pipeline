// src/api/client.js — Axios instance with error normalization (Phase 3)
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Error normalization
export function normalizeError(err) {
  if (err.response) {
    const data = err.response.data || {};
    const error = data.error || {};
    return {
      code: error.code || "HTTP_ERROR",
      message: error.message || err.response.statusText || "Request failed",
      status: err.response.status,
      details: error.details || [],
      requestId: error.request_id || null,
      retryAfter: err.response.headers?.["retry-after"] || null,
    };
  }
  if (err.request) {
    return {
      code: "NETWORK_ERROR",
      message: "Network error. Check your connection.",
      status: 0,
      details: [],
      requestId: null,
      retryAfter: null,
    };
  }
  return {
    code: "UNKNOWN_ERROR",
    message: err.message || "An unexpected error occurred.",
    status: 0,
    details: [],
    requestId: null,
    retryAfter: null,
  };
}

// API functions
export async function createGeneration(prompt, quality) {
  try {
    const res = await apiClient.post("/api/v1/generations", { prompt, quality });
    return { ok: true, data: res.data };
  } catch (err) {
    return { ok: false, error: normalizeError(err) };
  }
}

export async function getGeneration(jobId, signal) {
  try {
    const res = await apiClient.get(`/api/v1/generations/${jobId}`, { signal });
    return { ok: true, data: res.data };
  } catch (err) {
    return { ok: false, error: normalizeError(err) };
  }
}

export function getDownloadUrl(jobId) {
  return `${BASE_URL}/api/v1/generations/${jobId}/download`;
}

export default apiClient;