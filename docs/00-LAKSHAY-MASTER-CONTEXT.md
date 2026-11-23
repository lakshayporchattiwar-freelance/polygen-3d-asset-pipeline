# Lakshay's Master Context — PolyGen

Attach or paste this file with every prompt. Status tags: **[C] Confirmed**, **[P] Proposed**, **[D] Pending**. This file was written from the engineering documents in `docs/` (generated earlier, not yet verified against code). Where code disagrees, **code wins**; report the difference.

## 1. Overview
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) turns a natural-language prompt into a textured, optimized, downloadable GLB with a browser preview. [C]

## 2. Problem statement
Manual 3D asset creation (modeling, UV unwrapping, texturing, materials, optimization, export) needs specialist skill and time; small studios cannot produce many unique assets.

## 3. Product objectives
Real 3D geometry (not 2D images); textured and optimized GLB; asynchronous jobs with visible status; modular models behind adapters; private per-user assets.

## 4. AI generation workflow
Prompt → validation → job creation → 3D model inference → raw geometry → validation/cleanup → decimation → UV → texture synthesis → PBR material → GLB export + validation → storage → result. Order varies by model: Variant A (model produces texture) and Variant B (geometry-only, decimate before UV/texture). [P]

## 5. My responsibilities [C]
Technical leadership and architecture; AI model research, setup, inference, adapters, benchmarking; Python/FastAPI backend, jobs, errors, logging; mesh processing, UV integration, texture/material, QEM, GLB export; Supabase PostgreSQL schema/migrations/RLS/integration; API contract (backend side), integration, security and QA, documentation, demo. Not mine: React UI, dashboard, Three.js/R3F viewer (Archita, branch `archita`).

## 6. Technology stack
Python 3.10 initial [C] (verify against model needs), FastAPI, Uvicorn, Pydantic, python-dotenv [C]; Supabase PostgreSQL [C]; Supabase Auth and Storage [P]; Trimesh, Open3D, Blender/xatlas (UV tool [D]); QEM; GLB/GLTF [C].

## 7. GPU and environment constraints
Windows 11, local NVIDIA GPU, WSL2 Ubuntu [P], VS Code, Git/GitHub. **GPU model and VRAM unknown [D].** No cloud GPU. Never assume a model fits; observe with nvidia-smi and torch.

## 8. Candidate model status [D]
TRELLIS (text- and image-conditioned), Shap-E (text-conditioned, coarse), Hunyuan3D (shape + texture workflows, license to check), TripoSR (image-to-3D only; needs a text-to-image front step). None confirmed or integrated. Verify capabilities, VRAM, license from official sources.

## 9. Backend architecture [P]
Modular monolith: api, core, schemas, services, pipeline, adapters (TrellisAdapter, ShapEAdapter, HunyuanAdapter), texture, meshops. In-process queue, one worker, one GPU slot; no Redis/Celery/Kubernetes without need. Heavy model imports are lazy. See `docs/03-APPLICATION-ARCHITECTURE.md`.

## 10. Database architecture
Supabase PostgreSQL [C]. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics [P]. RLS on all tables; backend uses service role with explicit owner filters. GLBs live in object storage, never in rows. See `docs/06-DATABASE-SCHEMA.md`.

## 11. 3D processing pipeline
Validate (Trimesh/Open3D) → clean → QEM decimate (tier budgets draft 5k / standard 10k / high 30k [P]) → UV unwrap (xatlas or Blender [D]) → texture (native or SD+ControlNet [D]) → PBR (base color; constant roughness/metalness; normal optional [D]) → GLB export + Khronos validation. UV mapping, texture synthesis and PBR configuration are separate operations.

## 12. API contract (verify actual file before use)
Examples: `POST /api/v1/generations`, `GET /api/v1/generations/{job_id}`, `GET /api/v1/generations/{job_id}/download`, plus `GET /` and `GET /health`. States: queued, processing, optimizing, completed, failed. Foreign job IDs return 404. See `docs/10-API-CONTRACT.md`.

## 13. GitHub workflow
`main` stable; `lakshay` my work; `archita` hers. No force-push, no branch deletion, no overwriting others, no auto-commit/push/merge, no secrets in Git.

## 14. Development roadmap [C: four weeks]
W1 foundation and mesh generation; W2 texture and backend integration; W3 optimization and materials; W4 export and integration. Details in `docs/08-PHASES-AND-TIMELINE.md`; no calendar dates assigned.

## 15. Coding standards
Type hints, small functions, one implementation per concern, adapters isolate model code, typed errors, structured logging with job_id, tests with a stub adapter, pinned dependencies, no unnecessary dependencies.

## 16. Security standards
Verify JWT server-side; derive user_id from the token only; owner filter on every query; private bucket and short-lived signed URLs; service-role key backend-only; CORS allow-list; size/rate/queue limits; no secrets in logs; test only authorized environments.

## 17. Testing standards
Unit (stub adapter), API contract, database constraints and RLS (two users), mesh/UV/texture/GLB validation, E2E, recovery, regression, performance. A test counts only if it ran and its output was observed.

## 18. Important assumptions
A local NVIDIA GPU exists; at least one candidate model fits; the Infotact 60-second target is an aspiration; Supabase is not yet configured.

## 19. Pending decisions
GPU/VRAM (OD-01); primary model (OD-02); licenses (OD-03); Supabase Auth (OD-04) and Storage (OD-05); texture approach (OD-06); UV tool (OD-07); retention (OD-08); deployment (OD-09); history/delete (OD-10); rate limits (OD-11); quality tiers (OD-12).

## 20. Source-of-truth rules
1. Actual code and configuration.
2. Engineering documents in `docs/`.
3. This file.
4. Never invent: if unknown, write Unknown.
5. Never present a Proposed or Pending item as Confirmed.
6. Never claim a test, scan or benchmark ran unless output was observed.
