# 03 — Application Architecture

| Field | Value |
|---|---|
| Version | 0.1 |
| Status | Draft for review |
| Scope | Logical and deployment architecture of the PolyGen MVP |
| Related | [02-TRD](02-TRD.md), [04-Flow](04-APPLICATION-FLOW.md), [06-Database](06-DATABASE-SCHEMA.md), [10-API](10-API-CONTRACT.md) |

Tags: **[C]** confirmed · **[P]** proposed · **[D]** pending.

## 1. Architecture overview
A single-page React app, one FastAPI service, one local GPU worker (a background task inside or beside FastAPI), and Supabase for relational data, auth and file storage. It is deliberately a modular monolith suitable for two developers.

## 2. Architectural principles
1. **Simple first:** no microservices, Kubernetes, or Redis without demonstrated need.
2. **Async jobs:** HTTP never blocks on generation.
3. **Model isolation:** model-specific code and dependencies sit behind adapters.
4. **Metadata in Postgres, binaries in object storage.**
5. **Server-side trust:** identity comes from verified JWT; the browser never supplies `user_id`.
6. **Honest state:** every job always ends in `completed` or `failed`.

## 3. High-level architecture

```mermaid
flowchart LR
    U["User"] --> FE["React Frontend<br/>(browser)"]
    FE -->|"REST + JWT"| API["FastAPI Backend<br/>(WSL2 Ubuntu)"]
    API -->|"SQL / service role"| DB[("Supabase PostgreSQL")]
    API -->|"upload / signed URL"| ST[("Supabase Storage<br/>private bucket")]
    API --> WK["Pipeline Worker<br/>(background, one GPU slot)"]
    WK --> AD["Model Adapter"]
    AD --> GPU["Local NVIDIA GPU<br/>(inference)"]
    WK --> TX["Texture Engine"]
    WK --> MP["Mesh Processor"]
    WK --> EX["GLB Exporter"]
    FE -->|"auth (anon key)"| AUTH["Supabase Auth"]
    FE -->|"signed GLB URL"| ST
```

### Where each part runs

| Location | Components |
|---|---|
| Browser | React app, ModelViewer (Three.js/R3F), Axios client, optional Supabase JS client (anon key only) |
| FastAPI process (WSL2) | API Layer, auth verification, Job Manager, Pipeline Orchestrator, Storage Service, Supabase client (service role) |
| AI inference environment (WSL2, local GPU) | Model Adapters, Texture Engine models (SD/ControlNet if used), Mesh Processor, GLB Exporter. Initially the same machine, same Python service, separate virtual environments per adapter if dependencies conflict |
| Supabase | PostgreSQL tables + RLS, Auth, Storage bucket. **Never runs inference** |

## 4. Frontend architecture [C stack]
```
src/
  api/            axios client, endpoint wrappers, auth interceptor
  components/     PromptForm, StatusPanel, ModelViewer, DownloadButton, ErrorBanner
  hooks/          useGeneration (create + poll), useAuth
  pages/          Dashboard, (History — optional)
  assets/         sample.glb (for viewer development)
```
State is kept in React state/hooks; no global store is needed for the MVP. ModelViewer is a React Three Fiber `<Canvas>` containing `<Environment>`, lights, `<OrbitControls>` and a `<Model url>` using `useGLTF`.

## 5. Backend architecture [C stack]
```
backend/
  app/
    main.py            FastAPI app, CORS, routers
    api/               routes: root, health, generations
    core/              config, security (JWT verify), logging, errors
    schemas/           Pydantic request/response models
    services/          job_manager, storage_service, supabase_client
    pipeline/          orchestrator, stages, errors
    adapters/          base.py, trellis.py, shap_e.py, hunyuan.py
    texture/           texture_engine.py, uv.py
    meshops/           validate.py, clean.py, decimate.py, export_glb.py
  tests/
supabase/migrations/
```

## 6. AI generation architecture
The Pipeline Orchestrator runs stages in order, updating job status and progress after each stage. Which stages run depends on the model [P]:

- **Variant A — model produces textured mesh:** generate → validate/clean → decimate (and re-bake/transfer texture) → material check → export.
- **Variant B — geometry-only (or image-only) model:** [text→image if TripoSR] → generate raw mesh → validate/clean → decimate → UV unwrap → texture synthesis → material setup → export.

```mermaid
flowchart TD
    P["Validated prompt"] --> M{"Adapter produces<br/>textured mesh?"}
    M -->|"Yes: Variant A"| A1["Generate textured raw mesh"]
    A1 --> A2["Validate and clean"]
    A2 --> A3["QEM decimate + texture transfer or re-bake"]
    A3 --> G["Material check"]
    M -->|"No: Variant B"| B1["Generate raw mesh"]
    B1 --> B2["Validate and clean"]
    B2 --> B3["QEM decimate geometry"]
    B3 --> B4["UV unwrap"]
    B4 --> B5["Texture synthesis<br/>SD + ControlNet projection"]
    B5 --> G
    G --> E["Export GLB"]
    E --> V["glTF validation"]
    V --> S["Upload to Supabase Storage"]
```
Status mapping: `queued` (waiting) → `processing` (generation, UV, texture) → `optimizing` (validate, decimate, export, validate, upload) → `completed`. Any error → `failed`.

## 7. Model adapter architecture [C principle]

```python
# adapters/base.py  (design sketch, not implemented)
class ModelAdapter(Protocol):
    name: str
    def load(self) -> None: ...                    # load weights to GPU
    def generate(self, prompt: str, quality: str, out_dir: Path) -> RawMesh: ...
    def unload(self) -> None: ...                  # free VRAM
    @property
    def produces_texture(self) -> bool: ...
```

```mermaid
classDiagram
    class ModelAdapter {
      <<interface>>
      +name
      +produces_texture
      +load()
      +generate(prompt, quality, out_dir)
      +unload()
    }
    ModelAdapter <|-- TrellisAdapter
    ModelAdapter <|-- ShapEAdapter
    ModelAdapter <|-- HunyuanAdapter
    class AdapterRegistry {
      +get(name) ModelAdapter
    }
    AdapterRegistry --> ModelAdapter
```
Selection is by `MODEL_NAME` configuration; `generation_jobs.selected_model` records the adapter used. Only one adapter ships in the MVP [D, OD-02]. TripoSR would be wrapped as an adapter that first calls a text-to-image step.

## 8. Texture-generation architecture
`TextureEngine` has two strategies: `NativeTextureStrategy` (validates what the model produced) and `ProjectionTextureStrategy` (depth-conditioned SD/ControlNet, projection onto the UV atlas, seam inpainting). Chosen per adapter via `produces_texture`. Output: base-color image, optional normal map, constant or derived roughness/metalness [D, OD-06].

## 9. Mesh-processing architecture
`validate.py` (Trimesh/Open3D checks) → `clean.py` → `decimate.py` (QEM, tier budget) → `uv.py` (xatlas or Blender subprocess [D, OD-07]) → `export_glb.py` (embedded textures, PBR material, normalized scale). Blender, if used, runs as a headless subprocess with a timeout.

## 10. Supabase architecture [C database; P Auth/Storage]

```mermaid
flowchart LR
    FE["React Frontend"] -->|"sign in (anon key)"| AUTH["Supabase Auth"]
    AUTH -->|"JWT"| FE
    FE -->|"Bearer JWT"| API["FastAPI"]
    API -->|"verify JWT"| API
    API -->|"insert/update jobs, assets, files (service role)"| PG[("PostgreSQL<br/>RLS enabled")]
    API -->|"upload GLB (service role)"| BK[("Storage bucket<br/>generated-assets (private)")]
    API -->|"create signed URL"| BK
    FE -->|"GET signed URL"| BK
    PG -. "profiles.id = auth.users.id" .- AUTH
```

| Concern | Supabase does | FastAPI does |
|---|---|---|
| Identity | Issues and signs JWTs | Verifies JWT, derives `user_id` |
| Relational data | Stores rows, enforces constraints, RLS | Writes/reads with service role after explicit ownership checks |
| Files | Stores objects, creates signed URLs | Uploads GLB, requests short-lived signed URLs |
| Inference | Nothing | Runs on local GPU |
| Job orchestration | Nothing | Queue, worker, status transitions |

## 11. Authentication architecture [P]
Browser signs in with Supabase Auth (anon key). The returned JWT is attached to API calls. FastAPI verifies it on every `/api/v1` request. Dev-only `AUTH_MODE=disabled` uses a seeded dev user.

## 12. Storage architecture [P]
Private bucket `generated-assets`. Path `{user_id}/{job_id}/model.glb`. Metadata rows in `generated_assets` and `asset_files` hold `storage_path`. Files are delivered by short-lived signed URL (default TTL 15 minutes [P]) generated after an ownership check. Large binaries are never committed to GitHub.

## 13. API communication
REST/JSON over HTTPS (HTTP on localhost in dev). Versioned under `/api/v1`. Details in [10-API](10-API-CONTRACT.md).

```mermaid
sequenceDiagram
    participant FE as React Frontend
    participant API as FastAPI
    participant DB as Supabase PostgreSQL
    FE->>API: POST /api/v1/generations
    API->>DB: insert generation_jobs (queued)
    API-->>FE: 202 job_id, status queued
    loop every 2 s until terminal
        FE->>API: GET /api/v1/generations/{job_id}
        API->>DB: select job (owner check)
        API-->>FE: status, progress, result?
    end
```

## 14. Asynchronous job processing [P]
`POST` writes the job row, enqueues the `job_id` in an in-process `asyncio.Queue`, and returns. One worker coroutine takes jobs sequentially and runs blocking GPU work in a thread/process executor so the event loop stays responsive. On restart, stale in-progress jobs are marked `failed (SERVER_RESTART)`; `queued` jobs may be re-enqueued from the database. A dedicated queue is deferred until concurrency/reliability needs are proven.

## 15. Asset delivery
Completed status returns `result.viewer_url` (signed URL, short TTL). The viewer loads the GLB directly from Storage. `GET .../download` re-checks ownership and redirects to a signed URL with a download filename. Expired URLs are refreshed by calling the status endpoint again.

## 16. Error handling
Typed pipeline errors → error code + safe message stored on the job (`error_code`, `error_message`) → returned by status endpoint → shown in StatusPanel. Full traces stay in server logs.

```mermaid
flowchart TD
    S["Stage executes"] --> OK{"Success?"}
    OK -->|"Yes"| N["Update status/progress, next stage"]
    OK -->|"No"| C["Classify error"]
    C --> R["Release GPU memory, delete temp files"]
    R --> F["Set status failed + error_code + safe message"]
    F --> L["Log trace with job_id"]
```

## 17. Local GPU execution architecture
Windows 11 host driver → WSL2 Ubuntu → CUDA-enabled PyTorch → adapter. Weights live under a configured `MODEL_CACHE_DIR` on the WSL2 filesystem. Load-on-demand with unload after job (or keep resident if VRAM allows) [D, OD-01]. Only one inference at a time. The inference code is never exposed as a public endpoint; it is reachable only through the job queue.

## 18. Security boundaries
1. Browser ↔ API (untrusted client; JWT required).
2. API ↔ Supabase (service role kept server-side; RLS as second defense).
3. API ↔ GPU worker/Blender subprocess (sanitized inputs; timeouts; no shell interpolation of prompts).
4. Browser ↔ Storage (signed URLs only).
See [07-Security](07-SECURITY-AND-VULNERABILITY-TESTING.md).

## 19. Component responsibilities

| Component | Owner | Responsibility |
|---|---|---|
| PromptForm, StatusPanel, DownloadButton | Archita | Input, status, download |
| ModelViewer | Archita | GLB rendering, controls, lighting, PBR |
| API client / hooks | Archita | Calls, polling, errors |
| API Layer, schemas, auth verification | Lakshay | Endpoints, validation |
| Job Manager, Orchestrator | Lakshay | Queue, state machine |
| Model Adapters, Texture Engine | Lakshay | Generation, texturing |
| Mesh Processor, GLB Exporter | Lakshay | Validate, decimate, export |
| Storage Service, DB migrations | Lakshay | Supabase integration |
| API contract | Both | Agreed and versioned jointly |

## 20. Deployment architecture [D]
MVP: all components local (Vite dev server on 5173, FastAPI on 8000 in WSL2, Supabase hosted project). Production hosting is undecided [OD-09]; any deployment of the GPU worker needs authentication, rate limits and request-size limits before exposure.

```mermaid
flowchart LR
    subgraph Win["Windows 11 host"]
        BR["Browser"]
        subgraph WSL["WSL2 Ubuntu"]
            FA["FastAPI + worker"]
            MD["Model weights + temp files"]
        end
        GP["NVIDIA GPU"]
    end
    SB["Supabase (hosted)"]
    BR -->|"localhost"| FA
    FA --> GP
    FA --> MD
    FA --> SB
    BR -->|"signed URL"| SB
```

## 21. Architecture decisions and trade-offs

| ID | Decision | Alternative | Rationale |
|---|---|---|---|
| AD-01 | In-process queue, one worker | Redis/Celery | Two developers, one GPU; fewer moving parts. Trade-off: jobs not durable in memory, mitigated by DB state |
| AD-02 | Backend uses service role + explicit ownership checks | Frontend talks to DB directly | Keeps pipeline writes server-side; RLS remains defense in depth |
| AD-03 | Signed URLs for GLB | Proxy all bytes through FastAPI | Offloads bandwidth; short TTL limits exposure |
| AD-04 | Adapter pattern | Hard-wire one model | Model choice is pending and dependencies conflict |
| AD-05 | Decimate before UV/texture (Variant B) | Texture first | QEM does not preserve UVs reliably |
| AD-06 | Polling | WebSockets/SSE | Simpler; adequate for minute-scale jobs; SSE can be added later |

## Open questions
OD-01, 02, 04, 05, 06, 07, 09.
