# 04 — Application Flow

| Field | Value |
|---|---|
| Version | 0.1 |
| Status | Draft for review |
| Scope | User and system journey from opening PolyGen to downloading a GLB |
| Related | [03-Architecture](03-APPLICATION-ARCHITECTURE.md), [10-API](10-API-CONTRACT.md), [06-Database](06-DATABASE-SCHEMA.md) |

Tags: **[C]** confirmed · **[P]** proposed · **[D]** pending. Authentication steps apply only if Supabase Auth is adopted [P, OD-04].

## Contents
1 Entry · 2 Authentication · 3 Dashboard · 4 Prompt submission · 5 Validation · 6 Job creation · 7 AI inference · 8 Mesh processing · 9 Texture · 10 Optimization · 11 GLB export · 12 Storage · 13 Status updates · 14 Viewer loading · 15 Download · 16 Failure and retry

## Complete application flow

```mermaid
flowchart TD
    A["Open PolyGen"] --> B{"Auth enabled?"}
    B -->|"Yes"| C["Sign in via Supabase Auth"]
    B -->|"No: dev mode"| D["Dashboard"]
    C --> D
    D --> E["Enter prompt and quality"]
    E --> F["POST /api/v1/generations"]
    F --> G{"Valid?"}
    G -->|"No"| H["Show validation error"]
    H --> E
    G -->|"Yes"| I["Job queued, job_id returned"]
    I --> J["Poll status every 2 s"]
    J --> K{"Status"}
    K -->|"queued / processing / optimizing"| J
    K -->|"failed"| L["Show error, offer retry"]
    L --> E
    K -->|"completed"| M["Load GLB in viewer"]
    M --> N["Rotate / zoom / inspect"]
    N --> O["Download GLB"]
```

## 1. Application entry flow
The user opens the Vite-served app. The app reads `VITE_API_BASE_URL`, calls `GET /health` once to show a "backend unavailable" banner if needed, then routes to sign-in or the dashboard.

## 2. Authentication flow [P]
1. User signs in with Supabase Auth (method, e.g. email/password, undecided).
2. Supabase returns a JWT; the client keeps it in memory/session storage managed by the Supabase client.
3. Axios attaches `Authorization: Bearer <jwt>` to every API call.
4. A 401 response triggers a token refresh or a return to sign-in.
5. In `AUTH_MODE=disabled` (dev only), this step is skipped.

## 3. Dashboard flow
Dashboard shows PromptForm, StatusPanel (idle), and an empty viewer or the bundled sample. If history is approved [P, OD-10], a list of previous jobs appears.

## 4. Prompt submission flow
The user types a prompt and optionally selects `draft`/`standard`/`high`. Client-side checks (non-empty, 10–500 characters) give instant feedback but are **not trusted**; the backend validates again. Submit is disabled while a job is active (one active job per user [P]).

## 5. Prompt validation flow
FastAPI/Pydantic: string type; trim; length 10–500; allowed `quality` values; control characters removed; request size limit. Failure → `422` with the standard error envelope and per-field details. Success → continue.

## 6. Generation job creation
1. Derive `user_id` from the verified token.
2. Check per-user active-job limit and global queue size; otherwise `429`.
3. Insert `generation_jobs` (`status='queued'`, `progress=0`).
4. Enqueue `job_id`.
5. Return `202 Accepted` with `job_id`, `status`.

## 7. AI inference flow
Worker picks the next job → sets `status='processing'`, `started_at` → loads the adapter (`selected_model`) → `generate(prompt, quality)` → raw mesh saved in a per-job temp directory → progress ≈ 10–40%.

## 8. Mesh processing flow
Load raw mesh (Trimesh) → validate (NaN, degenerate faces, non-manifold edges via Open3D) → clean (remove duplicates, merge vertices, remove tiny fragments, fix normals) → record raw counts. Unrecoverable geometry → `MESH_INVALID`.

## 9. Texture workflow
- **Variant A:** the adapter already produced a texture; the Texture Engine checks UVs and the image.
- **Variant B:** decimate first (see below), UV unwrap, render depth/normal views, SD + ControlNet generate views, bake into an atlas, inpaint seams.
The exact order depends on the model [D]. Materials: base color from texture; roughness/metalness constants or derived values; optional normal map [D].

## 10. Mesh optimization
Status becomes `optimizing`. QEM decimation to the tier budget (`draft` 5k, `standard` 10k, `high` 30k triangles [P]). Variant A re-bakes or transfers the texture after decimation. Post-checks: face count within budget, UVs in range, no NaNs, texture present.

## 11. GLB export
Export binary glTF 2.0 with embedded textures and a PBR metallic-roughness material; normalize scale and center. Validate with the Khronos glTF Validator and by reloading in Trimesh. Failure → `EXPORT_FAILED`.

## 12. Supabase storage flow
Upload `model.glb` to `generated-assets/{user_id}/{job_id}/model.glb`. Insert `generated_assets` and `asset_files` rows; insert `generation_metrics`. If the upload fails → `STORAGE_UPLOAD_FAILED`; rows are not marked complete. Then set `status='completed'`, `progress=100`, `completed_at`. (Order matters: completion is written last.)

## 13. Generation status update
The worker updates `status`/`progress` in PostgreSQL at each stage boundary. The status endpoint reads the row (owner-checked) and, for `completed`, adds a fresh signed URL.

| Status | Typical progress | Meaning |
|---|---|---|
| `queued` | 0 | Waiting for the GPU slot |
| `processing` | 5–60 | Inference, UV, texture |
| `optimizing` | 60–95 | Clean, decimate, export, validate, upload |
| `completed` | 100 | Asset ready |
| `failed` | last value | Terminal error with code |

## 14. Viewer loading flow
`result.viewer_url` → `useGLTF(url)` → scene with HDRI `Environment`, key/fill lights, `OrbitControls` → auto-fit camera to the bounding box. A loading indicator is shown until the GLB resolves. If the URL has expired (403/401 from storage), the app re-fetches job status for a new URL and retries once.

## 15. Asset download flow
User clicks Download → browser requests `GET /api/v1/generations/{job_id}/download` with the bearer token → backend checks ownership and job `completed` → responds `302` to a short-lived signed URL with a download filename → browser saves `model.glb`. If the browser cannot attach a header on navigation, the frontend uses Axios to fetch the JSON redirect target or the `download_url` through a fetch with the token, then triggers the download [P: details in API contract].

## 16. Generation failure and retry flow
Any stage error → cleanup → `failed` with `error_code` and safe `error_message`. The UI shows the message and a **Retry** button that submits a new job with the same prompt (new `job_id`). Automatic retries are not performed because GPU failures (e.g., out-of-memory) are rarely transient; an automatic fallback to a lower tier may be considered after benchmarking [D].

## Sequence: text-to-3D

```mermaid
sequenceDiagram
    actor U as User
    participant FE as React Frontend
    participant API as FastAPI
    participant DB as Supabase PostgreSQL
    participant W as Pipeline Worker
    participant AI as Model Adapter + GPU
    participant MP as Mesh/Texture/Export
    participant ST as Supabase Storage
    U->>FE: Enter prompt, submit
    FE->>API: POST /api/v1/generations
    API->>API: Verify JWT, validate prompt
    API->>DB: insert job (queued)
    API-->>FE: 202 job_id
    W->>DB: status = processing
    W->>AI: generate(prompt, quality)
    AI-->>W: raw mesh
    W->>MP: clean, decimate, UV, texture
    W->>DB: status = optimizing
    MP-->>W: validated GLB
    W->>ST: upload model.glb
    W->>DB: insert asset rows, status = completed
    FE->>API: GET status (polling)
    API->>DB: read job (owner check)
    API->>ST: create signed URL
    API-->>FE: completed + viewer_url
    FE->>ST: GET GLB via signed URL
    U->>FE: rotate / zoom / download
```

## Generation job lifecycle

```mermaid
stateDiagram-v2
    [*] --> queued: job created
    queued --> processing: worker picks job
    processing --> optimizing: raw asset ready
    optimizing --> completed: GLB stored
    queued --> failed: cancelled / server restart
    processing --> failed: error / timeout / OOM
    optimizing --> failed: error / invalid mesh / upload failed
    completed --> [*]
    failed --> [*]
```
Terminal states are immutable. Retry creates a new job.

## Error-handling workflow

```mermaid
flowchart TD
    E["Error raised in stage"] --> T{"Type"}
    T -->|"Validation"| V["422 to client, no job"]
    T -->|"CUDA OOM"| O["Clear GPU cache"]
    T -->|"Inference exception"| I["Unload adapter"]
    T -->|"Invalid mesh / export / texture"| M["Remove temp files"]
    T -->|"Storage upload"| S["Keep local temp for debugging window [P]"]
    O --> F["Set failed with error_code"]
    I --> F
    M --> F
    S --> F
    F --> L["Log trace with job_id"]
    F --> U["Status endpoint returns safe message"]
    U --> R["UI shows error and Retry"]
```

## Frontend-backend interaction

```mermaid
flowchart LR
    PF["PromptForm"] -->|"createGeneration()"| AX["Axios client"]
    AX -->|"POST /api/v1/generations"| API["FastAPI"]
    SP["StatusPanel / useGeneration"] -->|"getGeneration() polling"| AX
    AX -->|"GET /api/v1/generations/{job_id}"| API
    SP -->|"viewer_url"| MV["ModelViewer"]
    MV -->|"GET GLB"| ST[("Supabase Storage")]
    DL["DownloadButton"] -->|"GET .../download"| API
```

## Assumptions and open questions
Polling interval and limits [P]; auth method [OD-04]; history/delete [OD-10]; texture order per model [OD-06]; retry behavior beyond manual resubmit [D].
