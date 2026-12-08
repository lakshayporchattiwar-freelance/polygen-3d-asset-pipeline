# PolyGen — Generative Text-to-3D Asset Pipeline

## 1. Project Overview

PolyGen is a generative 3D asset platform that transforms natural-language prompts into 3D models. Users can enter a text description, generate a 3D asset, preview it through an interactive viewer, inspect its properties, and download the generated file.

**Organization:** Infotact Solutions
**Project:** Advanced Generative AI Engineering — Project 2
**Domain:** Spatial Computing, Gaming & Generative 3D AI
**Status:** Development (Week 4 Complete — Backend-Frontend Integration Done)

## 2. Architecture

```
polygen-3d-asset-pipeline/
├── backend/                    # Python FastAPI backend (Lakshay)
│   ├── app/
│   │   ├── adapters/           # Model adapters (Shap-E, stub, registry)
│   │   ├── api/                # Routes (root, health, generations)
│   │   ├── core/               # Config, logging, errors, middleware, security
│   │   ├── meshops/            # validate, clean, decimate, export_glb
│   │   ├── pipeline/           # Orchestrator, stages, validator, errors, job_errors
│   │   ├── schemas/            # Pydantic models (generation, mesh)
│   │   ├── services/           # Job manager, worker, file handler, Supabase, AI provider
│   │   ├── texture/            # UV unwrap (xatlas), texture engine, PBR material
│   │   └── main.py
│   ├── tests/                  # 141 tests (all passing, GPU-free)
│   ├── .env.example
│   └── requirements.txt
├── PolyGen/frontend/           # React + Vite frontend (Archita/Lakshay)
│   ├── src/
│   │   ├── components/         # ModelViewer, PromptPanel, AppShell, etc.
│   │   ├── hooks/              # useGeneration, useRecentAssets, usePerfTier
│   │   ├── pages/              # Studio, Assets, Explore, Profile
│   │   ├── utils/              # formatters, modelMetrics
│   │   ├── api/                # client.js (Axios)
│   │   ├── dev/                # demoFixtures (dev-only)
│   │   └── styles/             # tokens.css
│   ├── package.json
│   └── vite.config.js
├── docs/                       # All documentation
├── prompt-library/             # 55 prompts across 17 categories
├── samples/                    # sample_chair.glb
├── scripts/                    # uv_unwrap.py
├── supabase/migrations/        # SQL migrations (0001_init, 0002_grants)
├── .gitignore
└── README.md
```

## 3. Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 18, Vite 5, JavaScript, CSS (Liquid Glass design system) |
| 3D Visualization | Three.js 0.187, React Three Fiber 8, @react-three/drei 9 |
| 3D Model Loading | OBJLoader, MTLLoader, GLTFLoader (useGLTF) |
| Mesh Processing | Python, Trimesh 5.2, Open3D 0.20, xatlas 0.0.11, scipy 1.17 |
| Texture Generation | Vertex colors (Shap-E native), PBR materials (constant roughness/metallic) |
| Text-to-3D | OpenAI Shap-E (300M, selected for 4GB VRAM) |
| Backend | Python 3.11, FastAPI 0.165, Uvicorn |
| Database | Supabase PostgreSQL (5 tables, RLS enabled) |
| AI Providers | Gemini 2.0 Flash, Groq Llama 3.3 70B (prompt enhancement) |
| Output | GLB (binary glTF 2.0) |
| Version Control | Git, GitHub |

## 4. API Endpoints

### Public
- `GET /` — API info
- `GET /health` — Health check (status, version, database, storage)

### Generation (requires auth in production)
- `POST /api/v1/generations` — Create generation job (202)
  - Body: `{ "prompt": string (10-500 chars), "quality": "draft"|"standard"|"high" }`
  - Response: `{ "job_id": UUID, "status": "queued", "message": "..." }`
- `GET /api/v1/generations/{job_id}` — Get job status
  - Response: `{ job_id, status, progress, stage_message, prompt, quality, created_at, started_at, completed_at, result, error }`
- `GET /api/v1/generations/{job_id}/download` — Download GLB (FileResponse, returns `model/gltf-binary`)

### Error Envelope
```json
{ "error": { "code": "ERROR_CODE", "message": "...", "details": [], "request_id": "req_xxx" } }
```

## 5. Mesh Processing Pipeline

```
Text Prompt → Prompt Validation → Shap-E Generation → Mesh Validation → Mesh Cleanup → Texture (Vertex Colors) → QEM Decimation → GLB Export → Download
```

### Tier Budgets (QEM Decimation)
| Tier | Target Triangles |
|---|---|
| draft | 5,000 |
| standard | 10,000 |
| high | 30,000 |

### Mesh Validation Checks
- Watertightness, manifoldness, degenerate faces, duplicate faces
- NaN/Inf vertices, connected components, normals, UV presence
- Configurable thresholds with pass/warn/fail status

### Mesh Cleanup Operations (switchable)
- Remove degenerate faces, remove duplicate faces
- Merge near-coincident vertices (tolerance-based)
- Drop tiny disconnected fragments
- Repair normals, optional hole filling
- Before/after stats with large-removal warnings

## 6. Database Schema (Supabase)

5 tables with RLS enabled:
- `profiles` — user profiles (linked to auth.users)
- `generation_jobs` — job tracking (status, progress, prompt, quality, error)
- `generated_assets` — completed assets (format, size, polygon/vertex counts, texture)
- `asset_files` — file storage paths (GLB, textures, previews)
- `generation_metrics` — timing and performance data

## 7. Security

- Dev mode: `AUTH_MODE=disabled`, all requests map to dev user
- Production: Supabase JWT verification via `get_current_user_id`
- RLS policies: users can only read their own data
- Service role client: backend is the only writer
- CORS: restricted to configured origins
- Error envelope: no stack traces, no secrets in responses

## 8. AI Providers

- **Gemini 2.0 Flash** — prompt enhancement, asset naming
- **Groq Llama 3.3 70B** — fallback for prompt enhancement
- Rate limiting: 10 req/min per provider (sliding window)
- Automatic fallback: Gemini → Groq on failure

## 9. Testing

### Backend (141 tests, all passing, GPU-free)
- Smoke tests (4): root, health, request ID, 404 envelope
- Adapter tests (9): stub adapter, registry, protocol compliance
- Pipeline tests (10): validation, stage order, error propagation
- Mesh validation tests (10): cube, NaN, Inf, degenerate, components, empty, bbox, normals
- Mesh cleanup tests (10): preserve, remove duplicates/degenerate, no mutation, merge, normals, warning, switchable, stats
- Decimation tests (12): reduce, budget, under-budget, no-NaN, valid faces, error, unknown tier/method, no mutation, Open3D, tier budgets, floor
- GLB export tests (9): creates file, validates, reload counts, no NaN, vertex colors, size cap, compare, normalized, no mutation
- Texture tests (9): native with/without colors, engine creation, unknown, projection UV, unwrap, no mutation, raw mesh
- Material tests (10): vertex colors, no colors, custom config, no mutation, texture validation, uniform, None, zero dim, export with/without colors
- Generation tests (8): valid create, short prompt, invalid quality, missing prompt, extra field, not found, invalid UUID, download not ready
- Worker tests (8): temp dir, safe filename, file size, dir size, cleanup, success, invalid prompt, enqueue
- Contract tests (12): root/health shape, create/get response shape, error envelope, 404, CORS preflight, extra field, invalid quality, short prompt, request ID
- Integration tests (5): health, full generation flow, invalid prompt, foreign job, error envelope
- Security tests (7): dev mode, missing auth, foreign job 404, no stack trace, CORS no wildcard, no secrets, production auth guard
- AI provider tests (8): rate limiter, Gemini/Groq success, fallback, both fail, rate limit, prompt enhancer
- Supabase tests (1): graceful degradation
- Review tests (9): error mapping, safe filename, file size, security

### Frontend
- Build: `npm run build` — passes (5.67s)
- Dev server: `npm run dev` — responds on port 5173
- No automated tests yet (manual verification)

## 10. GPU Benchmark

| Property | Value |
|---|---|
| GPU | NVIDIA GeForce RTX 2050 |
| VRAM | 4 GB |
| Driver | 581.29 (CUDA 13.0) |
| PyTorch | 2.14.1+cu126 |
| Shap-E load time (cached) | ~3s |
| Shap-E inference time | ~21s |
| Peak VRAM (Shap-E) | 2.26 GB |

## 11. Running the Application

### Backend
```bash
cd backend
python -m venv venv  # or use E:\polygen-env
pip install -r requirements.txt
cp .env.example .env  # Edit with Supabase credentials
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### Frontend
```bash
cd PolyGen/frontend
npm install
npm run dev  # http://localhost:5173
```

### Environment Variables (backend/.env)
```
ENVIRONMENT=development
AUTH_MODE=disabled
CORS_ALLOW_ORIGINS=http://localhost:5173
SUPABASE_URL=https://qcazvenwqwsuyecvahmf.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service_role_key>
GEMINI_API_KEY=<gemini_key>
GROQ_API_KEY=<groq_key>
MODEL_NAME=stub  # or shap-e
```

## 12. Recent Updates (Dec 2025)

<<<<<<< HEAD
=======
### Backend-Frontend Integration Complete
- **Download endpoint** (`GET /api/v1/generations/{job_id}/download`) now serves GLB files via `FileResponse` from permanent local storage
- **Permanent asset storage** added in `file_handler.py` — generated GLBs stored in `backend/assets/{job_id}/model.glb`
- **Worker updated** to call `store_asset()` after pipeline completion
- **140 backend tests passing** (1 Open3D optional test skipped)
- **Frontend integration** — `StudioPage` uses `useGeneration` hook with polling state machine matching backend API

### End-to-End Flow
```
StudioPage → POST /api/v1/generations → Poll GET /api/v1/generations/{job_id} 
→ GET /api/v1/generations/{job_id}/download (returns GLB)
```

## 13. Known Limitations

1. **Download endpoint implemented** — returns GLB via FileResponse from permanent local storage
2. No list/history endpoint — Recent Assets uses device-local localStorage
3. No thumbnails — neutral icon placeholder used
4. PBR materials use constant roughness/metallic (no derived maps)
5. Shap-E produces vertex colors only (no UV atlas, no PBR maps)
6. Production JWT verification implemented but not tested against real Supabase Auth
7. Ownership check in get_generation simplified (dev mode)
8. No frontend automated tests yet
9. WebGL-unavailable fallback not tested
10. Cross-browser testing not performed (Chrome only)

## 14. Deployment

### Frontend — Vercel

1. Push code to GitHub (`main` branch)
2. Go to [Vercel](https://vercel.com) → Add New Project → Import `polygen-3d-asset-pipeline`
3. Root directory: `PolyGen/frontend`
4. Build command: `npm run build`
5. Output directory: `dist`
6. Add environment variable: `VITE_API_BASE_URL=https://polygen-backend.onrender.com`
7. Deploy → Frontend URL: `https://polygen-frontend.vercel.app`

### Backend — Render

1. Go to [Render](https://render.com) → New → Web Service
2. Connect GitHub repo `polygen-3d-asset-pipeline`
3. Root directory: `backend`
4. Runtime: Python 3.11
5. Build command: `pip install -r requirements.txt`
6. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
7. Add environment variables from `backend/render.yaml`:
   - `CORS_ALLOW_ORIGINS=https://polygen-frontend.vercel.app`
   - `ENVIRONMENT=development` (bypasses auth guard for MVP without Supabase)
   - `MODEL_NAME=stub` (or `shap-e` for GPU rendering)
   - Supabase/AI provider keys (optional, only needed if AUTH_MODE=enabled)
8. Deploy → Backend URL: `https://polygen-backend.onrender.com`

> **Note:** Production deployment requires `ENVIRONMENT=production`, `AUTH_MODE=enabled`,
> and valid Supabase credentials. See `backend/app/core/config.py` `validate_auth_mode()`.

### Uptime Robot Monitoring

1. Go to [Uptime Robot](https://uptimerobot.com) → Add New Monitor
2. Monitor Type: HTTP(s)
3. URL: `https://polygen-backend.onrender.com/health`
4. Friendly Name: `PolyGen Backend Health`
5. Alert Contacts: Add your email/SMS
6. Interval: 5 minutes

## 15. Storage Footprint

- C: drive: 0 GB used by project (all artifacts on E:)
- E: drive: ~4.5 GB (venv, HF cache, work dir)
- GitHub: all code pushed to `lakshay` and `archita` branches, merged to `main`