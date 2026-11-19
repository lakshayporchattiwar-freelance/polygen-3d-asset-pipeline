# PolyGen Documentation Index

| Field | Value |
|---|---|
| Project | PolyGen — Generative Text-to-3D Asset Pipeline |
| Organization | Infotact Solutions (Advanced Generative AI Engineering, Vol. II, Project 3) |
| Document set version | 0.1 |
| Status | Draft for team review (no document has been approved yet) |
| Owners | Lakshay (`lakshay` branch), Archita (`archita` branch) |

## 1. Purpose and scope

This directory is the primary engineering reference for building PolyGen with a two-person team. It covers requirements, architecture, flows, data, security, schedule, testing and the frontend/backend API contract. **No application code has been written, no Supabase project has been configured, no model has been installed, and no security scan or test has been run.** Every SQL block, diagram and test case is a plan.

## 2. Project introduction

PolyGen turns a natural-language prompt (for example *"A rusted medieval broadsword with a glowing blue sapphire embedded in its hilt"*) into a textured, optimized, downloadable GLB 3D asset with an interactive browser preview. Real 3D geometry is required; a 2D image alone does not satisfy the product.

## 3. Documents

| # | File | Purpose |
|---|---|---|
| 1 | [01-PRD.md](01-PRD.md) | Product requirements, MVP scope, MoSCoW priorities, FR/NFR IDs |
| 2 | [02-TRD.md](02-TRD.md) | Technical requirements, model compatibility, hardware assumptions |
| 3 | [03-APPLICATION-ARCHITECTURE.md](03-APPLICATION-ARCHITECTURE.md) | Components, adapters, Supabase integration, diagrams |
| 4 | [04-APPLICATION-FLOW.md](04-APPLICATION-FLOW.md) | End-to-end flows, job lifecycle, error handling |
| 5 | [05-USER-USE-CASES.md](05-USER-USE-CASES.md) | Actors and UC-001..UC-010 |
| 6 | [06-DATABASE-SCHEMA.md](06-DATABASE-SCHEMA.md) | Supabase PostgreSQL schema, RLS, storage layout |
| 7 | [07-SECURITY-AND-VULNERABILITY-TESTING.md](07-SECURITY-AND-VULNERABILITY-TESTING.md) | Threat model, security test matrix |
| 8 | [08-PHASES-AND-TIMELINE.md](08-PHASES-AND-TIMELINE.md) | Four-week plan, task ownership |
| 9 | [09-QA-AND-TEST-PLAN.md](09-QA-AND-TEST-PLAN.md) | Test strategy, test-case matrix, release checklist |
| 10 | [10-API-CONTRACT.md](10-API-CONTRACT.md) | REST contract between FastAPI and React |

**Recommended reading order:** README → 01 PRD → 02 TRD → 03 Architecture → 04 Flow → 10 API Contract → 06 Database → 05 Use Cases → 08 Timeline → 07 Security → 09 QA.

Lakshay should read 02, 03, 06, 07 closely. Archita should read 01, 04, 10, 05 closely. Both review 08 and 09.

## 4. Decision status legend (used in every document)

| Tag | Meaning |
|---|---|
| **[C] Confirmed** | Explicitly established by the project team |
| **[P] Proposed** | Engineering recommendation awaiting team approval |
| **[D] Pending** | Unverified; depends on benchmarking, licensing or a team decision |

## 5. Confirmed decisions [C]

- Project name PolyGen; text-to-3D asset pipeline; two-person team.
- Lakshay: project lead, AI/backend, 3D processing. Archita: React frontend and 3D viewer.
- Frontend: React, Vite, JavaScript, Three.js, React Three Fiber, Drei, Axios.
- Backend: Python 3.10 (initially), FastAPI, Uvicorn, Pydantic, python-dotenv.
- Supabase PostgreSQL is the primary database.
- Local NVIDIA GPU on Windows 11 with Ubuntu on WSL2; no cloud GPU available.
- Four-week internship roadmap.

## 6. Technology summary

| Layer | Technology | Status |
|---|---|---|
| Frontend | React + Vite + JS, Three.js, R3F, Drei, Axios | [C] |
| Backend | FastAPI, Uvicorn, Pydantic | [C] |
| Database | Supabase PostgreSQL | [C] |
| Authentication | Supabase Auth | [P] |
| Object storage | Supabase Storage (private bucket) | [P] |
| 3D generation | One of TRELLIS, Shap-E, Hunyuan3D (TripoSR only with a text-to-image front step) | [D] |
| Texturing | Model-native texturing or Stable Diffusion + ControlNet | [D] |
| Mesh processing | Trimesh, Open3D, Blender / xatlas for UV | [C] libraries, [D] UV tool |
| Job execution | FastAPI background worker, single GPU slot, no external queue | [P] |

## 7. Important assumptions

1. A local NVIDIA GPU exists but its model and VRAM are unknown; no performance is promised.
2. The GPU is exposed to WSL2 through the Windows NVIDIA driver.
3. Supabase is not yet configured. Auth and Storage are recommendations.
4. The 60-second generation figure in the Infotact brief is a benchmark target, not an SLA.
5. The MVP serves a small number of concurrent users with one GPU job at a time.

## 8. Open technical decisions

| ID | Decision | Owner | Needed by |
|---|---|---|---|
| OD-01 | Exact GPU model and VRAM | Lakshay | Week 1 |
| OD-02 | Primary model and fallback | Lakshay | End Week 1 |
| OD-03 | Model licence review | Lakshay | Before Week 2 |
| OD-04 | Adopt Supabase Auth in MVP | Both | Week 1 |
| OD-05 | Adopt Supabase Storage (vs local disk) | Both | Week 1 |
| OD-06 | Texture approach (native vs SD + ControlNet) | Lakshay | Week 2 |
| OD-07 | UV unwrapping tool (xatlas vs Blender) | Lakshay | Week 2 |
| OD-08 | Asset and job retention policy | Both | Week 4 |
| OD-09 | Deployment target beyond local | Both | Week 4 |
| OD-10 | History and delete features in MVP | Both | Week 2 |
| OD-11 | Rate-limit values | Lakshay | Week 2 |
| OD-12 | "quality" tier parameters | Lakshay | After benchmarks |

## 9. Naming conventions used everywhere

- Tables: `profiles`, `generation_jobs`, `generated_assets`, `asset_files`, `generation_metrics`.
- Job states: `queued`, `processing`, `optimizing`, `completed`, `failed`.
- Adapters: `TrellisAdapter`, `ShapEAdapter`, `HunyuanAdapter`.
- Backend components: API Layer, Job Manager, Pipeline Orchestrator, Model Adapter, Texture Engine, Mesh Processor, GLB Exporter, Storage Service.
- Frontend components: PromptForm, StatusPanel, ModelViewer, DownloadButton.
- Endpoints: `GET /`, `GET /health`, `POST /api/v1/generations`, `GET /api/v1/generations/{job_id}`, `GET /api/v1/generations/{job_id}/download`.
