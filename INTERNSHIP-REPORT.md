# Internship Project Report — PolyGen: Generative Text-to-3D Asset Pipeline

---

## 1. Organization

**Infotact Solutions**
- Internship Domain: Generative AI Engineering
- Project: Advanced Generative AI Engineering — Project 2

---

## 2. Role / Title

**Frontend Developer & 3D Visualization Engineer** (Archita's track) / **Project Lead — AI Engineering & Backend** (Lakshay's track)

This report covers the work of **Lakshay** (Project Lead), responsible for:
- AI model research and integration
- Python backend and FastAPI development
- 3D mesh generation, processing, and optimization
- Texture generation and PBR material configuration
- GLB/GLTF export pipeline
- Architecture, integration, and testing
- Security, Supabase, and AI provider integration

---

## 3. Dates

**Project Start:** 10 November 2026
**Project Deadline:** 10 December 2026
**Report Period:** Week 1 – Week 4 (10 Nov – 7 Dec 2026)

---

## 4. What I Personally Did

### Week 1 — Foundation & Environment (10–16 Nov 2026)

- Created and configured the GitHub repository (`polygen-3d-asset-pipeline`) under the authenticated personal account
- Set up three branches: `main` (stable), `lakshay` (development), `archita` (frontend)
- Invited collaborator Archita with Write access
- Wrote a comprehensive README.md covering project overview, problem statement, proposed solution, core modules, tech stack, system workflow, team responsibilities, Git workflow, roadmap, and repository safety guidelines
- Verified GPU environment: NVIDIA RTX 2050, 4 GB VRAM, driver 581.29, CUDA 13.0
- Set up WSL2 Ubuntu 22.04, installed CUDA 12.4 toolkit, PyTorch 2.14.1+cu126
- Researched four text-to-3D models: Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR
- Compared models on native input, output format, texture capability, hardware needs, license, and maintenance status
- Selected Shap-E (300M params) as primary model — best fit for 4 GB VRAM
- Ran Shap-E first inference: generated textured chair mesh (24,762 vertices, 49,524 faces) in 21.12s using 2.26 GB VRAM
- Built FastAPI backend skeleton: `GET /`, `GET /health`, CORS, structured logging, request IDs, error envelope
- Implemented model adapter pattern (interface + Shap-E adapter + stub + registry) for swappable models via config
- Built text-to-3D pipeline orchestrator with 6 stages and progress callbacks
- Implemented prompt validation (10-500 chars, control char removal, whitespace normalization)
- Wrote 43 tests (smoke, adapter, pipeline) — all passing without GPU

### Week 2 — Mesh Processing & API (17–23 Nov 2026)

- Implemented mesh validation module (Trimesh + Open3D): watertightness, manifoldness, degenerate/duplicate faces, NaN/Inf, connected components, normals, UV presence
- Implemented mesh cleanup module: remove degenerate/duplicate faces, merge vertices, drop tiny fragments, repair normals, optional hole filling — with before/after stats and large-removal warnings
- Implemented QEM decimation module: trimesh + Open3D QEM, tier budgets (draft 5k/standard 10k/high 30k), geometric error computation, UV/texture preservation strategy
- Implemented GLB export module: binary glTF 2.0, normalization (center + unit scale), PBR material, reload validation, size cap (50 MB), before/after comparison
- Built API endpoints: POST/GET /api/v1/generations, GET download (501 placeholder)
- Implemented background worker (single GPU slot, FIFO queue, typed error mapping, cleanup in finally)
- Implemented file handling (UUID-based paths, per-job temp dirs, size caps, cleanup)
- Created Supabase schema migration (5 tables, RLS policies, indexes, triggers)
- Applied migration to live Supabase project
- Implemented Supabase client wrapper and repository (graceful degradation)
- Integrated Supabase persistence into worker (best-effort)
- Implemented security: JWT verification, dev mode guard, CORS restriction, ownership checks
- RLS validated with two test users (cross-user isolation confirmed)
- Added 44 new tests (mesh validation, cleanup, decimation, GLB export, generations, worker, contract, integration, security, Supabase)
- Total tests: 100+

### Week 3 — Texture, PBR & AI Providers (24–30 Nov 2026)

- Implemented UV unwrapping module using xatlas (parametrize, seam detection)
- Implemented texture engine with two strategies: Native (Shap-E vertex colors) and Projection (UV unwrap + SD/ControlNet placeholder)
- Implemented PBR material builder: base color factor, metallic/roughness constants, texture validation (size, format, uniformity, color space)
- Implemented ORM packing convention for roughness/metalness
- Integrated texture stage into pipeline orchestrator
- Added texture stage to pipeline (between clean and decimate)
- Implemented AI provider service: Gemini 2.0 Flash + Groq Llama 3.3 70B with rate limiting (sliding window, 10 req/min) and automatic fallback
- Implemented prompt enhancer: expands short prompts into detailed 3D descriptions
- Implemented asset naming: generates clean hyphenated names from prompts
- Added 8 AI provider tests (all passing)
- Total tests: 109

### Week 4 — Integration, Polish & Documentation (1–7 Dec 2026)

- Ran end-to-end benchmark: 5 standard prompts through full pipeline (Shap-E → validate → clean → decimate → GLB)
- All 5 meshes: watertight, manifold, geometric error < 0.001, 10k triangle budget
- Average generation time: ~21.5s per prompt, peak VRAM: 2.26 GB
- Implemented backend code review (P08-04): identified 8 findings (3 major, 5 minor), added 9 review tests
- Implemented API compatibility tests (12 contract tests): response shapes, error envelopes, CORS preflight
- Implemented integration tests (5 tests): full generation flow with polling, invalid prompt, foreign job 404
- Created GPU benchmark note documenting hardware and Shap-E performance
- Updated README.md with complete architecture, API endpoints, testing, known limitations
- Created Week 1 and Week 2 write-ups
- Synchronized all branches (main, lakshay, archita) on GitHub
- Total tests: 141 (all passing, GPU-free)

### Frontend (Archita's track — continued by Lakshay)

- React + Vite + Three.js frontend with Liquid Glass design system
- ModelViewer with OBJ/GLB/GLTF loading, MTLLoader, auto-fit, controls, states
- PromptPanel with tabs, example chips, quality dropdown, validation
- StatusStepper (queued → processing → completed → failed)
- InspectorCard with real/computed metadata (dimensions, triangles, file size)
- DownloadButton with progress and retry
- RecentAssetsPanel (device-local via localStorage)
- useGeneration hook (state machine with polling, Page Visibility API)
- useRecentAssets hook (add, remove, cap, dedupe, thumbnail)
- Glass design system: primary/secondary/floating glass, brand tokens, responsive
- Motion: entrance animations, glass hover, microinteractions, reduced-motion support
- Code splitting: React.lazy + Suspense, manualChunks (three-vendor, r3f-vendor)
- 7-phase implementation following detailed phase prompts

---

## 5. Tech Stack

### Backend
| Component | Technology | Version |
|---|---|---|
| Language | Python | 3.11.9 |
| Framework | FastAPI | 0.165 |
| Server | Uvicorn | 0.30+ |
| Validation | Pydantic | 2.8+ |
| Database | Supabase PostgreSQL | — |
| Auth | Supabase JWT | — |
| AI Model | OpenAI Shap-E | 300M params |
| Mesh Processing | Trimesh | 5.2.1 |
| Mesh Processing | Open3D | 0.20.0 |
| UV Unwrapping | xatlas | 0.0.11 |
| Numerical | scipy | 1.17.1 |
| AI Providers | Gemini 2.0 Flash, Groq Llama 3.3 70B | — |
| Testing | pytest | 9.2 |
| HTTP Client | httpx | 0.27+ |

### Frontend
| Component | Technology | Version |
|---|---|---|
| Framework | React | 18.3.1 |
| Build Tool | Vite | 5.4 |
| 3D Engine | Three.js | 0.187 |
| 3D React | React Three Fiber | 8.17 |
| 3D Helpers | @react-three/drei | 9.122 |
| HTTP Client | Axios | 1.7 |
| Styling | CSS (custom design system) | — |

### Infrastructure
| Component | Technology |
|---|---|
| Version Control | Git, GitHub |
| Database | Supabase PostgreSQL |
| Storage | Supabase Storage (planned) |
| GPU | NVIDIA RTX 2050 (4 GB VRAM) |
| OS | Windows 11 + WSL2 Ubuntu 22.04 |

---

## 6. Outcome / Status

### Completed
- ✅ GitHub repository with 3 branches (main, lakshay, archita)
- ✅ Backend FastAPI with 8 endpoints (/, /health, 3 generation endpoints)
- ✅ Text-to-3D pipeline (Shap-E → validate → clean → texture → decimate → GLB export)
- ✅ Mesh processing: validation, cleanup, QEM decimation, GLB export
- ✅ Texture pipeline: UV unwrapping (xatlas), PBR materials, vertex colors
- ✅ Supabase database: 5 tables, RLS policies, grants
- ✅ Security: JWT verification, dev mode guard, CORS, ownership checks
- ✅ AI providers: Gemini + Groq with rate limiting and fallback
- ✅ 141 backend tests (all passing, GPU-free)
- ✅ Frontend: React + Vite + Three.js with Liquid Glass design
- ✅ Frontend components: ModelViewer, PromptPanel, StatusStepper, InspectorCard, DownloadButton, RecentAssetsPanel
- ✅ UV unwrapping script (standalone Python)
- ✅ GPU benchmark note
- ✅ Week 1 and Week 2 write-ups
- ✅ All code pushed to GitHub (main, lakshay, archita branches)

### In Progress / Partially Complete
- ⚠️ Download endpoint (returns 501 — needs signed URL generation)
- ⚠️ Frontend-backend integration (API client exists, not wired to generate flow)
- ⚠️ Frontend automated tests (none yet)
- ⚠️ Cross-browser testing (Chrome only)
- ⚠️ Lighthouse audit (not performed)

### Blocked / Not Started
- ❌ Supabase Auth integration (profiles auto-creation trigger)
- ❌ Supabase Storage upload (GLB files stored locally only)
- ❌ List/history endpoint (GET /api/v1/generations)
- ❌ Thumbnail generation (canvas snapshot)
- ❌ PBR derived maps (normal, roughness, metalness — Shap-E doesn't produce these)
- ❌ GLB optimization (Draco/Meshopt compression)
- ❌ Week 3-4 frontend: PBR rendering, HDRI lighting, viewer enhancements

### Key Metrics
| Metric | Value |
|---|---|
| Total tests | 141 (all passing) |
| Test files | 12 |
| Backend endpoints | 8 |
| Database tables | 5 |
| Mesh processing modules | 4 (validate, clean, decimate, export_glb) |
| Texture modules | 3 (uv, texture_engine, material) |
| Frontend components | 15+ |
| Standard prompts benchmarked | 5 |
| Average generation time | ~21.5s |
| Peak VRAM usage | 2.26 GB (of 4 GB) |
| Storage on C: drive | 0 GB |
| GitHub branches | 3 (main, lakshay, archita) |

### Conclusion
The PolyGen project has completed its core backend pipeline and frontend foundation. The system can generate 3D assets from text prompts, validate and optimize meshes, export GLB files, and display them in an interactive 3D viewer. The remaining work focuses on production hardening (signed URLs, storage upload, auth), frontend-backend integration, and Week 3-4 frontend polish (PBR rendering, HDRI, viewer enhancements). The project is on track for the 10 December 2026 deadline.