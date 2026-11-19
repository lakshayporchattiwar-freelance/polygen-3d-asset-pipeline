# 02 — Technical Requirements Document (TRD)

| Field | Value |
|---|---|
| Version | 0.1 |
| Status | Draft for review |
| Scope | Technical requirements for the PolyGen MVP |
| Related | [01-PRD](01-PRD.md), [03-Architecture](03-APPLICATION-ARCHITECTURE.md), [06-Database](06-DATABASE-SCHEMA.md) |

Tags: **[C]** confirmed · **[P]** proposed · **[D]** pending. Requirement IDs: TR-xxx.

## 1. Technical overview
A React/Three.js browser app talks over REST to a FastAPI backend. FastAPI validates requests, creates a job row in Supabase PostgreSQL, and a background worker runs the pipeline on the local NVIDIA GPU (inside WSL2 Ubuntu). The result GLB is stored in a private bucket; the frontend receives a short-lived URL to display and download it. Supabase does **not** run inference.

## 2. Technology stack and rationale

| Technology | Status | Why |
|---|---|---|
| React + Vite + JavaScript | [C] | Fast dev server; team familiarity; JS chosen over TS |
| Three.js, React Three Fiber, Drei | [C] | R3F gives declarative scenes; Drei supplies `useGLTF`, `OrbitControls`, `Environment` |
| Axios | [C] | Simple HTTP client with interceptors for auth headers |
| Python 3.10, FastAPI, Uvicorn, Pydantic | [C] | Same language as ML tooling; typed validation; async + OpenAPI docs |
| python-dotenv | [C] | Local environment configuration |
| Supabase PostgreSQL | [C] | Selected relational database; RLS; SQL migrations |
| Supabase Auth | [P] | Issues JWTs that FastAPI can verify; integrates with RLS |
| Supabase Storage | [P] | Private buckets and signed URLs avoid building file serving |
| Trimesh, Open3D | [C] | Mesh I/O, validation, decimation |
| Blender (headless) / xatlas | [D] | Needed for UV unwrapping; Trimesh and Open3D do not provide production UV unwrapping |
| Stable Diffusion + ControlNet | [D] | Needed only for geometry-only models |

## 3. Development environment [C unless noted]
Windows 11 host; Ubuntu on WSL2 for AI/backend; VS Code (Remote-WSL); Git/GitHub with branches `main`, `lakshay`, `archita`. Frontend can run on Windows or in WSL2.

## 4. Hardware assumptions
- A local NVIDIA GPU exists. **Model and VRAM are unknown [D, OD-01].** No performance figures are promised.
- The NVIDIA driver is installed on Windows only; WSL2 receives GPU access through it. Do not install a Linux display driver inside WSL2.
- CUDA toolkit and PyTorch build versions must match the model's requirements.
- Cloud GPU is unavailable [C]. Models run locally; weights are stored on local disk (WSL2 ext4 filesystem, not `/mnt/c`, for speed).
- Verification step (Week 1): run `nvidia-smi` in WSL2 and a PyTorch `torch.cuda.is_available()` check, and record GPU name and VRAM in the benchmark log.

## 5. Frontend requirements

| ID | Requirement |
|---|---|
| TR-FE-01 | Vite + React app with PromptForm, StatusPanel, ModelViewer, DownloadButton |
| TR-FE-02 | API base URL from `VITE_API_BASE_URL`; only the Supabase **anon** key may be used in the browser (if Auth adopted) |
| TR-FE-03 | Poll `GET /api/v1/generations/{job_id}` every 2 s, back off to 5 s after 30 s, stop on `completed`/`failed` |
| TR-FE-04 | ModelViewer loads GLB via Drei `useGLTF`, supports orbit rotate, zoom, pan |
| TR-FE-05 | Lighting plus HDRI environment through Drei `Environment`; PBR materials render via `MeshStandardMaterial` from the GLB |
| TR-FE-06 | Handle loading, empty, error and expired-URL states (refetch status to get a fresh URL) |
| TR-FE-07 | Dispose geometries/textures on unmount to avoid GPU memory leaks |
| TR-FE-08 | A bundled sample GLB lets viewer work proceed before the backend exists |

## 6. Backend requirements

| ID | Requirement |
|---|---|
| TR-BE-01 | FastAPI app exposing the endpoints in [10-API](10-API-CONTRACT.md) |
| TR-BE-02 | Pydantic models validate all request bodies and path parameters |
| TR-BE-03 | `POST /generations` inserts a `generation_jobs` row with `status='queued'` and returns immediately |
| TR-BE-04 | A single worker consumes queued jobs one at a time (one GPU slot); queue length capped (default 10 [P]) |
| TR-BE-05 | Pipeline stages update `status` and `progress` in the database |
| TR-BE-06 | On startup, jobs left in `processing`/`optimizing` are marked `failed` with code `SERVER_RESTART` |
| TR-BE-07 | Model adapters share one interface (see Architecture §7); model-specific imports live only inside adapters |
| TR-BE-08 | Hard per-job timeout (configurable; value set after benchmarking [D]) |
| TR-BE-09 | `torch.cuda.empty_cache()` and temp-file cleanup in a `finally` block after every job |
| TR-BE-10 | Configuration from environment variables; `.env` is git-ignored; `.env.example` is committed |
| TR-BE-11 | The service-role key exists only in backend environment variables |

## 7. Database requirements
Supabase PostgreSQL [C]. Tables `profiles`, `generation_jobs`, `generated_assets`, `asset_files`, `generation_metrics` [P]. RLS enabled on all exposed tables. SQL migrations kept in the repository (`supabase/migrations/`) and applied through the Supabase CLI. Full design in [06-Database](06-DATABASE-SCHEMA.md). Binaries never go in table rows.

## 8. AI model requirements

Capabilities as understood from public project descriptions; **verify against current upstream repositories and licences before committing [D].**

| Candidate | Native input | Output | Notes for PolyGen |
|---|---|---|---|
| OpenAI Shap-E | Text (also image) | Implicit 3D representation decoded to mesh; coarse geometry, simple vertex-color appearance | Lightest option; fastest to try; quality limited; needs separate texturing for good results |
| Microsoft TRELLIS | Text-conditioned and image-conditioned variants | Structured latent decoded to mesh/Gaussians; GLB export with textures in its pipeline | Strongest candidate for native textured output; higher VRAM expected; Linux/CUDA focus, so WSL2 is appropriate; confirm exact VRAM needs |
| Tencent Hunyuan3D | Primarily image-conditioned; text via a text-to-image step in some workflows | Shape generation plus a separate texture (paint) stage | Shape and texture have different hardware needs; texture stage is heavier; licence has usage restrictions to check |
| TripoSR | **Image only** (not native text-to-3D) | Mesh from a single image | Usable only after a text-to-image step (e.g., Stable Diffusion); fast; adds one more model to the chain |

Requirements:
- TR-AI-01: Select the primary model by benchmark on the 5 standard prompts using: VRAM headroom, quality, time, licence, setup effort.
- TR-AI-02: Keep a fallback model that fits the GPU.
- TR-AI-03: Do not assume candidates are integrated simultaneously; one adapter at a time ships in MVP.
- TR-AI-04: Record model name/version, GPU name, timings and peak VRAM per job in `generation_metrics`.
- TR-AI-05: Pin dependency versions per adapter in a separate requirements file or virtual environment because model stacks often conflict.

## 9. 3D processing requirements
- TR-3D-01: Intermediate formats: PLY/OBJ/GLB; final delivered format GLB.
- TR-3D-02: Mesh validation using Trimesh (`is_watertight`, face/vertex counts, degenerate faces, NaN checks) and Open3D (non-manifold edges/vertices).
- TR-3D-03: Cleanup: remove duplicate/degenerate faces, merge close vertices, fix normals, remove tiny disconnected components (threshold [P]).
- **Mesh processing, UV unwrapping, texture synthesis and material configuration are four separate operations** with different tools and failure modes:
  1. Mesh processing: validation, cleanup, decimation (Trimesh/Open3D).
  2. UV unwrapping: assigning 2D coordinates (xatlas or Blender Smart UV) — [D, OD-07].
  3. Texture synthesis: producing image data (model-native, or SD + ControlNet) — [D, OD-06].
  4. Material configuration: wiring base color, roughness, metalness, normal into a glTF PBR material.

## 10. Texture-generation requirements
- TR-TX-01: Variant A (model-native textures): use the model's own texture output; validate that UVs and texture exist.
- TR-TX-02: Variant B (geometry-only models): UV unwrap, render depth/normal maps from several views, run SD + ControlNet to generate views, project/bake into a UV texture atlas, inpaint seams.
- TR-TX-03: Generative image models give base color. Roughness, metalness and normal maps require a separate derivation method (heuristic, constant values, or a dedicated model). MVP default: base-color texture plus constant roughness/metalness values; normal map optional [D].
- TR-TX-04: Texture resolution default 1024×1024 (`draft` 512, `high` 2048) [P].
- TR-TX-05: Validate: texture present, non-uniform, expected size, UV coordinates in [0,1], no NaN.

## 11. Mesh optimization requirements
- TR-MO-01: QEM decimation (`simplify_quadric_decimation` in Open3D, or Trimesh with `fast-simplification`).
- TR-MO-02: Target triangle budgets by tier [P]: `draft` 5k, `standard` 10k, `high` 30k.
- TR-MO-03: Open3D/Trimesh QEM operates on geometry and does not guarantee UV preservation. Therefore: in Variant B, decimate **before** UV unwrapping and texturing; in Variant A, decimate then transfer/re-bake the texture, or use Blender's Decimate with UV-preserving settings.
- TR-MO-04: Record raw and final polygon/vertex counts.

## 12. GLB/GLTF export requirements
- TR-EX-01: Export binary glTF 2.0 (`.glb`) with embedded textures and a PBR metallic-roughness material.
- TR-EX-02: Validate output with the Khronos glTF Validator and by reloading in Trimesh.
- TR-EX-03: Y-up, meters-scale convention; normalize and center the model [P].
- TR-EX-04: Maximum accepted file size configurable (default 50 MB [P]).

## 13. Authentication requirements [P, OD-04]
- TR-AU-01: Supabase Auth issues JWTs; the frontend sends `Authorization: Bearer <jwt>`.
- TR-AU-02: FastAPI verifies the signature, expiry and audience using Supabase's JWKS/JWT secret, and takes `user_id` from the verified `sub` claim only.
- TR-AU-03: `AUTH_MODE=disabled` is permitted for local development only and maps all requests to a seeded dev user; it must be impossible to enable in production configuration.

## 14. Storage requirements [P, OD-05]
Private bucket `generated-assets`; path `{user_id}/{job_id}/model.glb` (textures under the same prefix if stored separately). Bucket is never public. Fallback if Storage is not adopted: local `storage/` directory served only through the authenticated download endpoint.

## 15. API requirements
Defined in [10-API](10-API-CONTRACT.md): versioned prefix `/api/v1`, JSON bodies, consistent error envelope, job-based async lifecycle, CORS limited to known origins.

## 16. Error-handling requirements
- TR-ER-01: Each pipeline stage raises typed errors mapped to error codes (`MODEL_INFERENCE_FAILED`, `OUT_OF_MEMORY`, `TEXTURE_FAILED`, `MESH_INVALID`, `EXPORT_FAILED`, `STORAGE_UPLOAD_FAILED`, `TIMEOUT`, `SERVER_RESTART`).
- TR-ER-02: Users see a safe message; stack traces go only to server logs.
- TR-ER-03: CUDA out-of-memory is caught, GPU cache released, job marked `failed`.

## 17. Performance requirements
- No guaranteed generation time before hardware benchmarking [D]. The Infotact 60-second figure is tracked as an aspiration.
- Benchmark protocol: 5 standard prompts × each candidate model × each quality tier; record stage timings, peak VRAM, triangle counts.
- Viewer target: interactive frame rate on a typical laptop for ≤ 30k triangles [P], to be measured.

## 18. Scalability considerations
MVP: one GPU slot, in-process queue. If concurrent users or restart-safe queues become necessary, introduce a dedicated queue (for example a Postgres-backed queue or Redis) and a separate worker process. Not introduced now because there is no demonstrated need.

## 19. Dependency management
- Frontend: `package.json` + lockfile; `npm audit` in CI.
- Backend: separate virtual environments per adapter; pinned versions; `pip-audit`.
- Model weights excluded from Git (use `.gitignore`, document download steps).
- `.env.example` documents all variables.

## 20. Deployment considerations
MVP runs locally. A production target (and hosting for the GPU worker) is undecided [D, OD-09]. Do not expose the GPU worker or any inference endpoint publicly without authentication, rate limiting and request-size limits.

## 21. Technical constraints
Python 3.10 initially; model stacks may demand different Python/PyTorch/CUDA versions; WSL2 GPU memory is shared with Windows (display usage reduces available VRAM); Supabase free-tier limits may affect storage size.

## 22. Outstanding decisions
OD-01 to OD-12 in the [README](README.md#8-open-technical-decisions). The ones that block implementation soonest: OD-01 (GPU), OD-02 (model), OD-04/05 (Auth/Storage), OD-06/07 (texturing and UV tooling).

## Confirmed vs proposed vs pending summary

| Category | Items |
|---|---|
| Confirmed | React/Vite/JS, Three.js/R3F/Drei/Axios, Python/FastAPI, Supabase PostgreSQL, WSL2 + local NVIDIA GPU, Trimesh/Open3D, QEM, GLB export |
| Proposed | Supabase Auth and Storage, table design, job queue approach, tier budgets, error codes |
| Pending | GPU specs, model choice and licence, texture approach, UV tool, retention, deployment |
