// Dev-only demo fixtures (tree-shaken in production)
export const demoFixtures = {
  completed: {
    job_id: "demo-job-1",
    status: "completed",
    progress: 100,
    stage_message: "Done",
    prompt: "A futuristic robotic dragon with violet metallic armor",
    quality: "standard",
    created_at: "2025-04-24T10:00:00Z",
    started_at: "2025-04-24T10:00:05Z",
    completed_at: "2025-04-24T10:00:30Z",
    result: {
      asset_id: "demo-asset-1",
      file_format: "glb",
      file_size_bytes: 2516582,
      polygon_count: 48752,
      vertex_count: 24376,
      has_texture: true,
      viewer_url: null,
      viewer_url_expires_at: null,
      download_url: null,
    },
    error: null,
  },
  processing: {
    job_id: "demo-job-2",
    status: "processing",
    progress: 45,
    stage_message: "Generating geometry",
    prompt: "A medieval sword with engraved details",
    quality: "standard",
    created_at: "2025-04-24T11:00:00Z",
    started_at: "2025-04-24T11:00:05Z",
    completed_at: null,
    result: null,
    error: null,
  },
  queued: {
    job_id: "demo-job-3",
    status: "queued",
    progress: 0,
    stage_message: "Queued",
    prompt: "A fantasy forest tree",
    quality: "draft",
    created_at: "2025-04-24T12:00:00Z",
    started_at: null,
    completed_at: null,
    result: null,
    error: null,
  },
  failed: {
    job_id: "demo-job-4",
    status: "failed",
    progress: 0,
    stage_message: "Failed",
    prompt: "A detailed treasure chest",
    quality: "standard",
    created_at: "2025-04-24T13:00:00Z",
    started_at: "2025-04-24T13:00:05Z",
    completed_at: "2025-04-24T13:00:10Z",
    result: null,
    error: { code: "MODEL_INFERENCE_FAILED", message: "Generation failed due to GPU memory." },
  },
  empty: null,
};

export const sampleAssets = [
  { id: "1", name: "Treasure Chest", date: "Apr 24, 2025", format: "GLB" },
  { id: "2", name: "Fantasy Tree", date: "Apr 23, 2025", format: "GLB" },
  { id: "3", name: "Knight Helmet", date: "Apr 22, 2025", format: "GLB" },
  { id: "4", name: "Modern Chair", date: "Apr 21, 2025", format: "GLB" },
];

export function useDemo() {
  if (!import.meta.env.DEV) return null;
  const params = new URLSearchParams(window.location.search);
  const demo = params.get("demo");
  if (!demo) return null;
  return demoFixtures[demo] || null;
}

export function isDemoMode() {
  return import.meta.env.DEV && new URLSearchParams(window.location.search).has("demo");
}