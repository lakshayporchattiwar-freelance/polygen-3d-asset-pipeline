# 08 — Project Phases, Development Timeline and Task Allocation

| Field | Value |
|---|---|
| Version | 0.1 |
| Status | Draft for review |
| Scope | Four-week internship plan [C], split between Lakshay and Archita |
| Related | [01-PRD](01-PRD.md), [03-Architecture](03-APPLICATION-ARCHITECTURE.md), [09-QA](09-QA-AND-TEST-PLAN.md) |

No calendar dates are assigned; the plan uses Week 1–Week 4 until real dates are supplied. Task IDs: `L-` = Lakshay, `A-` = Archita, `B-` = both.

## 1. Ownership principle
Each major module has exactly one owner. Shared work is limited to the API contract, integration testing, reviews and final validation.

| Module | Owner |
|---|---|
| Module 1 — 3D Generative Engine | Lakshay |
| Module 2 — Texture Synthesis Engine | Lakshay |
| Module 3 — Mesh Optimization Engine | Lakshay |
| Backend and API, Supabase integration | Lakshay |
| Module 4 — Interactive 3D Viewer | Archita |
| Frontend (dashboard, prompt UI, status UI, API integration) | Archita |
| API contract, integration tests, reviews | Both |

## 2. Timeline (Gantt)
`Day N` below means the Nth day since kickoff (Week 1 = Days 1–7, and so on). The `2000-01-` dates exist only so the chart renders; they are not real dates.

```mermaid
gantt
    title PolyGen four-week plan (Day N since kickoff)
    dateFormat YYYY-MM-DD
    axisFormat Day %d
    section Week 1 Lakshay
    GPU verification and model research     :l1, 2000-01-01, 3d
    Environment setup and first raw mesh    :l2, after l1, 3d
    Backend foundation (FastAPI, health)    :l3, 2000-01-01, 7d
    section Week 1 Archita
    React/Vite and dashboard shell          :a1, 2000-01-01, 3d
    R3F viewer with sample GLB              :a2, after a1, 4d
    section Week 2 Lakshay
    Texture workflow and UV tooling         :l4, 2000-01-08, 4d
    Generation API and job orchestration    :l5, 2000-01-08, 7d
    Supabase schema, storage, auth wiring   :l6, 2000-01-10, 4d
    section Week 2 Archita
    Prompt form and API client              :a3, 2000-01-08, 3d
    Status polling and error states         :a4, after a3, 4d
    section Week 3 Lakshay
    Mesh validation and QEM decimation      :l7, 2000-01-15, 4d
    UV/texture validation and GLB prep      :l8, after l7, 3d
    section Week 3 Archita
    PBR material rendering                  :a5, 2000-01-15, 3d
    Lighting, HDRI, viewer improvements     :a6, after a5, 4d
    section Week 4 Lakshay
    GLB/GLTF export and validation          :l9, 2000-01-22, 3d
    Reliability, backend tests, docs        :l10, after l9, 4d
    section Week 4 Archita
    Download, polish, responsiveness        :a7, 2000-01-22, 4d
    Viewer testing                          :a8, after a7, 3d
    section Both
    Integration, QA, security pass          :b1, 2000-01-25, 4d
```

## 3. Phases

### Week 1 — Foundation and Mesh Generation

**Objectives:** prove the GPU and a model work; stand up both app skeletons.

| ID | Task | Owner | Depends on |
|---|---|---|---|
| L-101 | Verify GPU in WSL2 (`nvidia-smi`, PyTorch CUDA), record GPU name/VRAM [OD-01] | Lakshay | — |
| L-102 | Research and shortlist models; record licences [OD-02, OD-03] | Lakshay | — |
| L-103 | Environment setup (Python 3.10 venv, CUDA/PyTorch, dependencies) | Lakshay | L-101 |
| L-104 | First raw mesh from a text prompt via one adapter (OBJ/PLY) | Lakshay | L-103 |
| L-105 | FastAPI skeleton: `GET /`, `GET /health`, config, CORS | Lakshay | — |
| B-106 | Agree draft API contract ([10-API](10-API-CONTRACT.md)) and sample GLB | Both | — |
| A-101 | React + Vite scaffold, routing, dashboard layout | Archita | — |
| A-102 | Install Three.js, R3F, Drei; render sample GLB with orbit controls | Archita | B-106 (sample GLB) |

**Deliverables:** GPU/benchmark note; one raw mesh; running FastAPI; viewer showing a sample GLB.
**Acceptance:** `/health` returns OK; raw mesh opens in a mesh viewer; sample GLB rotates/zooms in browser.
**Testing:** smoke tests; viewer loads a known-good GLB.
**Risks:** WSL2/CUDA setup delays; model too large for VRAM (fallback to a lighter model).
**Review checkpoint:** end of Week 1 — model shortlist and first mesh, viewer demo.
**Milestone:** a basic application displays a sample or generated 3D asset.

### Week 2 — Texture and Backend Integration

| ID | Task | Owner | Depends on |
|---|---|---|---|
| L-201 | Decide texture approach [OD-06] and UV tool [OD-07]; implement texture workflow | Lakshay | L-104 |
| L-202 | Mesh processing scripts (load, clean, convert) | Lakshay | L-104 |
| L-203 | `POST` and `GET` generation endpoints with Pydantic validation | Lakshay | L-105, B-106 |
| L-204 | Job manager, single-worker queue, status/progress updates | Lakshay | L-203 |
| L-205 | Supabase: migrations dev project, job rows, storage upload, Auth decision [OD-04/05] | Lakshay | — |
| A-201 | PromptForm with validation | Archita | B-106 |
| A-202 | Axios client, `useGeneration` hook, polling | Archita | L-203 (or mocked API) |
| A-203 | Loading, progress, failure UI states | Archita | A-202 |
| B-204 | Mid-project review: geometry audit (chair, sword not blobs), texture mapped in viewer | Both | L-201, A-202 |

**Deliverables:** textured sample through the backend; frontend calling the real API.
**Acceptance:** submit prompt → job progresses → viewer shows textured asset; failures show a message.
**Testing:** API tests (valid/invalid prompts, job lifecycle); mocked-backend UI tests.
**Risks:** texture seams/UV quality; API drift (mitigate with versioned contract and a mock server).
**Review checkpoint:** Mid-Project Review at end of Week 2.
**Milestone:** frontend and backend integrated with a textured asset workflow.

### Week 3 — Optimization and Materials

| ID | Task | Owner | Depends on |
|---|---|---|---|
| L-301 | Mesh validation (Trimesh/Open3D) and cleanup | Lakshay | L-202 |
| L-302 | QEM decimation to tier budgets (e.g., 500k → ~10k triangles) | Lakshay | L-301 |
| L-303 | UV and texture validation; texture re-bake/transfer after decimation | Lakshay | L-302, L-201 |
| L-304 | GLB preparation (PBR material, normalization) | Lakshay | L-303 |
| A-301 | PBR material rendering (roughness, metalness, normal) | Archita | L-304 sample GLBs |
| A-302 | Lighting rig and HDRI environment maps | Archita | A-102 |
| A-303 | Viewer improvements: auto-fit camera, reset view, polygon count display | Archita | A-301 |

**Deliverables:** optimized, textured GLB; viewer rendering PBR under HDRI lighting.
**Acceptance:** final triangles within tier budget; textures intact; viewer displays correctly.
**Testing:** mesh-quality tests; visual regression screenshots; GLB validator.
**Risks:** decimation damaging UVs (mitigate: decimate before UV in Variant B); derived roughness/metalness maps not available [D].
**Review checkpoint:** end of Week 3.
**Milestone:** an optimized and textured model is displayed correctly.

### Week 4 — Final Export and Integration

| ID | Task | Owner | Depends on |
|---|---|---|---|
| L-401 | Final GLB/GLTF export + Khronos validation | Lakshay | L-304 |
| L-402 | Pipeline reliability: timeouts, OOM handling, restart recovery, cleanup | Lakshay | L-204 |
| L-403 | Backend tests, security checks on own matrix, technical docs update | Lakshay | all backend |
| A-401 | Download button wired to download endpoint | Archita | L-401 |
| A-402 | UI polish and responsiveness | Archita | — |
| A-403 | Viewer testing across Chrome/Edge/Firefox | Archita | A-303 |
| B-404 | End-to-end validation on the 5 standard prompts; QA and security matrix pass; release checklist | Both | all |

**Deliverables:** complete end-to-end app; updated documentation; test results recorded honestly.
**Acceptance:** PRD §19 criteria pass; release checklist in [09-QA](09-QA-AND-TEST-PLAN.md) complete.
**Testing:** E2E, regression, security matrix, performance benchmark log.
**Risks:** late integration bugs; unmet time target (report measured numbers, not the 60 s aspiration).
**Review checkpoint:** Final Review.
**Milestone:** a complete end-to-end PolyGen application.

## 4. Developer responsibility matrix

| Area | Lakshay | Archita |
|---|---|---|
| Architecture and tech selection | **Owner** | Review |
| AI model research and inference | **Owner** | — |
| Texture and mesh processing | **Owner** | — |
| FastAPI, jobs, Supabase | **Owner** | Consumer |
| React app and dashboard | Review | **Owner** |
| 3D viewer, materials, lighting | Provide sample GLBs | **Owner** |
| API contract | Co-owner | Co-owner |
| Integration and E2E tests | Co-owner | Co-owner |
| Documentation | Backend/AI docs | Frontend docs, both review |

## 5. Weekly milestone checklist
- [ ] **W1:** GPU verified; model shortlist; raw mesh; FastAPI health; sample GLB in viewer.
- [ ] **W2:** texture workflow; endpoints; prompt UI; polling; mid-project review passed.
- [ ] **W3:** validation + QEM; texture preserved; PBR + HDRI viewer.
- [ ] **W4:** GLB export validated; download; polish; E2E; documentation; final review.

## 6. Critical dependencies

| Dependency | Needed by | Impact if late |
|---|---|---|
| Working GPU/CUDA in WSL2 | Week 1 | Blocks all AI work |
| Model chosen and licence cleared (OD-02/03) | End of Week 1 | Blocks texture design |
| API contract agreed | Week 1 | Integration rework |
| Sample GLB from Lakshay (or any public sample) | Week 1 | Blocks viewer testing |
| Supabase project and Auth/Storage decision | Week 2 | Blocks persistence |
| Decimated, textured GLBs | Week 3 | Blocks PBR validation |

## 7. Parallel work
Frontend and backend run in parallel from Day 1 using the API contract plus a mock backend and a sample GLB. Week 1: model research ∥ React scaffold. Week 2: texture workflow ∥ prompt UI. Week 3: decimation ∥ PBR rendering. Week 4: export ∥ download UI. Strictly sequential: GPU verification → model run; mesh cleanup → decimation → texture bake; export → download test.

## Assumptions and open questions
Four-week duration and weekly goals follow the Infotact brief [C]; task splits and durations are [P]. Actual dates [D]. Whether Auth/history/delete enter MVP [OD-04, OD-10].
