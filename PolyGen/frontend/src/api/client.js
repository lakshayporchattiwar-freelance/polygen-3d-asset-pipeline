import axios from "axios";

// Empty baseURL keeps requests on the Vite /api proxy in development.
// Set VITE_API_BASE_URL only when intentionally targeting another API origin.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

export function normalizeError(err) {
  if (err.response) {
    const data = err.response.data || {};
    const error = data.error || {};
    const status = err.response.status;
    const fallback = status === 401
      ? "Your session is not authorized. Please sign in again."
      : status === 422
        ? "Please check your prompt and generation settings."
        : status === 429
          ? "The generation queue is busy. Please try again shortly."
          : status >= 500
            ? "The generation service is temporarily unavailable."
            : err.response.statusText || "Request failed";
    return {
      code: error.code || "HTTP_ERROR",
      message: error.message || fallback,
      status,
      details: error.details || [],
      requestId: error.request_id || null,
      retryAfter: err.response.headers?.["retry-after"] || null,
    };
  }
  if (err.request) {
    return { code: "NETWORK_ERROR", message: "Could not reach PolyGen. Check that the backend is running and try again.", status: 0, details: [], requestId: null, retryAfter: null };
  }
  return { code: "UNKNOWN_ERROR", message: err.message || "An unexpected error occurred.", status: 0, details: [], requestId: null, retryAfter: null };
}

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
    const res = await apiClient.get(`/api/v1/generations/${encodeURIComponent(jobId)}`, { signal });
    return { ok: true, data: res.data };
  } catch (err) {
    if (signal?.aborted) return { ok: false, aborted: true, error: normalizeError(err) };
    return { ok: false, error: normalizeError(err) };
  }
}

export function getDownloadUrl(jobId) {
  return `${BASE_URL}/api/v1/generations/${encodeURIComponent(jobId)}/download`;
}

export default apiClient;
