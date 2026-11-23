# 01 — Product Requirements Document (PRD)

| Field | Value |
|---|---|
| Version | 0.1 |
| Status | Draft for review |
| Scope | PolyGen MVP and near-term roadmap |
| Related | [02-TRD](02-TRD.md), [03-Architecture](03-APPLICATION-ARCHITECTURE.md), [10-API](10-API-CONTRACT.md) |

Tags: **[C]** confirmed, **[P]** proposed, **[D]** pending (see [README](README.md#4-decision-status-legend-used-in-every-document)).

## Contents
1. Document purpose · 2. Product overview · 3. Problem · 4. Solution · 5. Vision · 6. Objectives · 7. Target users · 8. Personas · 9. User needs · 10. Core features · 11. Functional requirements · 12. Non-functional requirements · 13. MVP scope · 14. Out of scope · 15. User stories · 16. MoSCoW · 17. Constraints · 18. Success metrics · 19. Acceptance criteria · 20. Assumptions · 21. Risks · 22. Future enhancements

## 1. Document purpose
Defines what PolyGen must do, for whom, and what "done" means for the MVP, so Lakshay and Archita build against one source of truth.

## 2. Product overview
PolyGen is a web application. A user enters a text prompt; the backend runs a multi-stage generative and mesh-processing pipeline on a local GPU; the user previews the result in an interactive WebGL viewer and downloads a GLB file. [C]

## 3. Problem statement
Creating a game-ready 3D asset by hand needs modeling, UV unwrapping, texturing, material setup, polygon optimization and export. Each step needs specialist skill and time. Small studios and indie developers cannot hand-build large numbers of unique assets.

## 4. Proposed solution
A web interface plus an AI pipeline that automates the main stages: generate geometry, texture it, optimize it, export GLB, preview and download. Automation produces a usable starting asset; it does not replace an artist's final polish.

## 5. Product vision
Let an indie developer go from an idea in one sentence to an engine-ready asset in minutes, locally and privately.

## 6. Product objectives

| ID | Objective | Measure |
|---|---|---|
| OBJ-1 | Generate real 3D geometry from text | Recognizable object on the standard prompt set (see QA doc) |
| OBJ-2 | Deliver textured, optimized GLB | File opens in a glTF validator and in the viewer |
| OBJ-3 | Keep the user informed during long jobs | Status visible at every stage |
| OBJ-4 | Keep the system modular | A second model can be added by writing one adapter |
| OBJ-5 | Keep user assets private | No cross-user access (security tests) |

## 7. Target users
Indie game developers, environment/prop artists needing quick base assets, XR/AR prototypers, and students exploring 3D generative AI. [P]

## 8. User personas

**Maya, indie game developer.** Solo; needs dozens of props; limited modeling skill. Wants to type a description and get a file that imports into Unity/Unreal.

**Dev, environment artist at a small studio.** Wants fast base meshes to refine in Blender. Cares about polygon count and clean topology.

**Sam, XR prototyper.** Needs placeholder assets quickly; cares about browser preview and GLB compatibility.

## 9. User needs
Describe an object in plain language; see progress; inspect the result from all angles; get a standard file; understand clear errors; keep assets private.

## 10. Core features
1. Prompt submission and validation. 2. Asynchronous generation job. 3. Status display. 4. Text-to-3D geometry generation. 5. Texturing and material setup. 6. Mesh validation and QEM decimation. 7. GLB export and storage. 8. Interactive viewer. 9. Download.

## 11. Functional requirements

| ID | Requirement | Priority | Status |
|---|---|---|---|
| FR-001 | User can submit a text prompt | Must | [C] |
| FR-002 | System validates the prompt (type, 10–500 characters, not blank) and rejects invalid input with a clear error | Must | [P] limits |
| FR-003 | User can choose a quality tier (`draft`, `standard`, `high`); default `standard` | Should | [P] |
| FR-004 | System creates a generation job and returns a `job_id` immediately without waiting for generation | Must | [C] |
| FR-005 | User can check job status (`queued`, `processing`, `optimizing`, `completed`, `failed`) | Must | [C] |
| FR-006 | UI shows progress and a human-readable stage message | Must | [P] |
| FR-007 | System generates raw 3D geometry with a pretrained model through a model adapter | Must | [C] |
| FR-008 | System applies textures to the geometry (model-native or SD/ControlNet workflow) | Must | [D] approach |
| FR-009 | System configures PBR materials (base color; roughness/metalness values; normal map if available) | Should | [D] |
| FR-010 | System validates and cleans the mesh (degenerate faces, non-manifold, normals) | Must | [P] |
| FR-011 | System reduces polygon count with QEM decimation to a target budget per quality tier | Must | [C] technique |
| FR-012 | System exports a GLB file | Must | [C] |
| FR-013 | System stores the GLB in object storage and metadata in PostgreSQL | Must | [P] storage |
| FR-014 | Viewer loads and renders the GLB in the browser | Must | [C] |
| FR-015 | User can rotate, zoom and pan the model | Must | [C] |
| FR-016 | Viewer provides lighting and environment-map (HDRI) lighting | Should | [C] scope, [P] detail |
| FR-017 | User can download the GLB | Must | [C] |
| FR-018 | On failure, the UI shows a clear message and the job ends in `failed` | Must | [P] |
| FR-019 | User can retry a failed generation by resubmitting the prompt | Should | [P] |
| FR-020 | User can sign in; every job and asset is owned by one user | Should | [P] |
| FR-021 | User can view own generation history | Could | [P] |
| FR-022 | User can delete own generated asset | Could | [P] |
| FR-023 | UI displays polygon and vertex counts of the final asset | Should | [P] |

## 12. Non-functional requirements

| ID | Requirement | Status |
|---|---|---|
| NFR-001 | Generation time is measured per model and quality tier and recorded in `generation_metrics`. The Infotact 60-second figure is a benchmark target, not a guarantee | [D] |
| NFR-002 | API read endpoints respond fast enough for 2-second polling (target p95 < 500 ms, measured) | [P] |
| NFR-003 | A failed job never crashes the server; GPU memory is released after every job | [P] |
| NFR-004 | Private assets are reachable only by their owner | [P] |
| NFR-005 | No secrets (Supabase service-role key) in frontend code or Git | [C] principle |
| NFR-006 | Works in current Chrome, Edge and Firefox with WebGL2 | [P] |
| NFR-007 | UI is usable at desktop and tablet widths | [P] |
| NFR-008 | Models are isolated behind adapters; adding one does not change API or frontend | [C] |
| NFR-009 | Structured logs with a request/job ID; no prompt text beyond what is needed | [P] |
| NFR-010 | Setup is reproducible from documented steps on Windows 11 + WSL2 | [P] |

## 13. MVP scope

**In MVP:** FR-001–FR-008, FR-010–FR-015, FR-017, FR-018. Should-haves FR-003, FR-006, FR-009, FR-016, FR-019, FR-023 are included if the weekly milestones hold. FR-020 (auth) is included if OD-04 is approved; otherwise the MVP runs in single-user dev mode.

## 14. Out of scope (MVP)
Image-to-3D input, user file uploads, animation/rigging, multi-asset scenes, social sharing or public galleries, payments, mobile apps, cloud GPU hosting, fine-tuning models, team workspaces, admin dashboard, multiple GPU workers.

## 15. User stories

| ID | Story | Requirements |
|---|---|---|
| US-01 | As a creator, I enter a description so that a 3D object is generated | FR-001, FR-002, FR-004 |
| US-02 | As a creator, I see progress so that I know the job is working | FR-005, FR-006 |
| US-03 | As a creator, I rotate and zoom the result so that I can judge quality | FR-014, FR-015, FR-016 |
| US-04 | As a creator, I download a GLB so that I can use it in Unity/Unreal | FR-012, FR-017 |
| US-05 | As a creator, I get a clear error and can retry when generation fails | FR-018, FR-019 |
| US-06 | As a creator, I see only my own assets | FR-020, NFR-004 |
| US-07 | As a creator, I review past generations | FR-021 |
| US-08 | As a creator, I delete assets I no longer need | FR-022 |
| US-09 | As a developer, I swap AI models without frontend changes | NFR-008 |

## 16. MoSCoW summary
- **Must:** FR-001, 002, 004, 005, 007, 008, 010, 011, 012, 013, 014, 015, 017, 018
- **Should:** FR-003, 006, 009, 016, 019, 020, 023
- **Could:** FR-021, FR-022
- **Won't (this release):** items in section 14

## 17. Product constraints
Two developers and four weeks; local GPU only with unknown specs [D]; Python 3.10 initially, and some models may force a different Python/CUDA/PyTorch combination; Supabase free-tier limits [D]; model licences may restrict use [D].

## 18. Success metrics

| Metric | Target | Notes |
|---|---|---|
| End-to-end success rate on the 5 standard prompts | ≥ 4 of 5 produce a recognizable, valid GLB | [P], measured in QA |
| Final polygon count | Within tier budget (`standard` default 10k triangles) | Budget [P] |
| Exported GLB passes glTF validation | 100% of accepted outputs | |
| Generation time | Recorded; compare with the 60 s aspiration | No guarantee |
| Cross-user access in security tests | 0 successes | |

## 19. Acceptance criteria (MVP)
1. Entering the sword prompt returns a `job_id` in under 1 second.
2. Status advances through the defined states and ends `completed` or `failed`.
3. A completed job shows a textured model in the viewer with rotate and zoom.
4. The downloaded GLB loads in the viewer and a standalone glTF viewer.
5. A forced model failure produces `failed` with a readable message and releases GPU memory.
6. User B cannot read user A's job or file (if auth is enabled).

## 20. Assumptions
A usable local GPU exists; at least one candidate model runs on it; the Infotact brief's feature list is the agreed scope; Supabase accounts can be created by the team.

## 21. Risks

| ID | Risk | Impact | Mitigation |
|---|---|---|---|
| R-01 | GPU VRAM too small for the preferred model | High | Benchmark Week 1; fall back to Shap-E |
| R-02 | Output geometry is blobby or unrecognizable | High | Standard prompt audit at mid-project review |
| R-03 | Texture seams or poor UVs | Medium | Use model-native texturing or xatlas + projection; validate |
| R-04 | Decimation destroys UVs/textures | Medium | Decimate before UV/bake, or use Blender |
| R-05 | Licence disallows intended use | Medium | OD-03 review |
| R-06 | WSL2/CUDA setup delays | Medium | Start Day 1; document steps |
| R-07 | Four weeks is tight for two people | High | MoSCoW cuts; sample GLB lets frontend proceed in parallel |

## 22. Future enhancements
Image-to-3D input; additional models; asset library with tags; admin role; public sharing; queue service when concurrency grows; cloud GPU option; automatic LOD generation; FBX/USDZ export.

## Open questions
OD-01–OD-12 in the [README](README.md#8-open-technical-decisions).
