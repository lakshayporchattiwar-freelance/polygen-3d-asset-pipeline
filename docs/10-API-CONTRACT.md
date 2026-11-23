# 10 — Frontend and Backend API Contract

| Field | Value |
|---|---|
| Version | 0.1 (API version `v1`) |
| Status | Draft: must be agreed by Lakshay (backend) and Archita (frontend) before implementation |
| Scope | REST contract between React and FastAPI |
| Related | [01-PRD](01-PRD.md), [03-Architecture](03-APPLICATION-ARCHITECTURE.md), [04-Flow](04-APPLICATION-FLOW.md), [06-Database](06-DATABASE-SCHEMA.md), [07-Security](07-SECURITY-AND-VULNERABILITY-TESTING.md) |

Tags: **[C]** confirmed · **[P]** proposed · **[D]** pending. Authentication is **[P]** (OD-04). Nothing here is implemented yet.

## 1. API architecture
JSON over HTTP(S). Resource: `generations` (a generation job and its resulting asset). Long work is asynchronous: `POST` returns at once with a `job_id`; the client polls `GET`. Examples use UUIDs because `generation_jobs.id` is a UUID; shortened ids in examples are illustrative only.

## 2. Base URL configuration
- Frontend: `VITE_API_BASE_URL` (dev default `http://localhost:8000`).
- Backend CORS origins: `CORS_ALLOW_ORIGINS` (dev default `http://localhost:5173`).
- All versioned routes live under `/api/v1`.

## 3. Authentication requirements [P]
- Header: `Authorization: Bearer <supabase_jwt>` on every `/api/v1/*` request.
- Backend verifies signature, expiry, audience; derives `user_id` from the token; **ignores any `user_id` in a body**.
- `GET /` and `GET /health` are public.
- Dev mode (`AUTH_MODE=disabled`, development only): header optional, requests map to a dev user.
- Signed asset URLs need no header.

## 4. Request validation

| Field | Rule |
|---|---|
| `prompt` | required, string, trimmed, 10–500 characters, no control characters |
| `quality` | optional, one of `draft`, `standard`, `high`; default `standard` |
| Body | JSON only (`Content-Type: application/json`); max ~8 KB [P]; unknown fields rejected |
| `job_id` (path) | must be a valid UUID, otherwise `422` |

## 5. Endpoints

### 5.1 `GET /` (public)
```json
{ "name": "PolyGen API", "version": "0.1.0", "api_version": "v1", "docs": "/docs" }
```
`docs` is present only in development.

### 5.2 `GET /health` (public)
```json
{ "status": "ok", "version": "0.1.0", "database": "ok", "storage": "ok" }
```
`status` is `ok` or `degraded`. GPU details are not exposed publicly; they may be added to an authenticated or development-only variant [P].

### 5.3 `POST /api/v1/generations` — create a job (auth required)
Request:
```json
{
  "prompt": "A medieval sword with a glowing blue sapphire",
  "quality": "standard"
}
```
Response `202 Accepted`:
```json
{
  "job_id": "7b1c4e52-2f0d-4a5e-9a57-0c1d0b9d41e2",
  "status": "queued",
  "message": "Generation job created successfully"
}
```
Errors: `401`, `413`, `422`, `429` (rate limit or queue full).

### 5.4 `GET /api/v1/generations/{job_id}` — job status (auth required)
Response `200` while running:
```json
{
  "job_id": "7b1c4e52-2f0d-4a5e-9a57-0c1d0b9d41e2",
  "status": "processing",
  "progress": 35,
  "stage_message": "Generating geometry",
  "prompt": "A medieval sword with a glowing blue sapphire",
  "quality": "standard",
  "created_at": "2026-01-01T10:00:00Z",
  "started_at": "2026-01-01T10:00:03Z",
  "completed_at": null,
  "result": null,
  "error": null
}
```
Response `200` when `completed`:
```json
{
  "job_id": "7b1c4e52-2f0d-4a5e-9a57-0c1d0b9d41e2",
  "status": "completed",
  "progress": 100,
  "stage_message": "Done",
  "prompt": "A medieval sword with a glowing blue sapphire",
  "quality": "standard",
  "created_at": "2026-01-01T10:00:00Z",
  "started_at": "2026-01-01T10:00:03Z",
  "completed_at": "2026-01-01T10:02:10Z",
  "result": {
    "asset_id": "0f3a8d5e-6b1c-4d0e-8f2a-5c7b9e1d2a34",
    "file_format": "glb",
    "file_size_bytes": 2480112,
    "polygon_count": 9876,
    "vertex_count": 5120,
    "has_texture": true,
    "viewer_url": "https://<signed-storage-url>",
    "viewer_url_expires_at": "2026-01-01T10:17:12Z",
    "download_url": "/api/v1/generations/7b1c4e52-2f0d-4a5e-9a57-0c1d0b9d41e2/download"
  },
  "error": null
}
```
Response `200` when `failed`:
```json
{
  "job_id": "9d44b7a1-1c2e-4f3a-8b55-2e6d7c8f9a10",
  "status": "failed",
  "progress": 45,
  "stage_message": "Generation failed",
  "prompt": "An ancient stone castle",
  "quality": "high",
  "created_at": "2026-01-01T11:00:00Z",
  "started_at": "2026-01-01T11:00:02Z",
  "completed_at": "2026-01-01T11:01:40Z",
  "result": null,
  "error": { "code": "OUT_OF_MEMORY", "message": "The GPU ran out of memory. Try a lower quality setting." }
}
```
Errors: `401`, `404` (not found **or not owned**), `422` (bad UUID).

### 5.5 `GET /api/v1/generations/{job_id}/download` — download GLB (auth required)
Success: `302 Found` with `Location:` a short-lived signed URL (download filename set). Errors: `401`, `404`, `409 ASSET_NOT_READY` (job not `completed`).
Browser note [P]: a plain link cannot send the bearer header. The frontend therefore calls this endpoint through Axios/fetch with the token (`redirect: 'manual'` or `maxRedirects: 0` and read `Location`), or simply uses `result.viewer_url` (a signed URL already authorized) with the HTML `download` attribute. Both paths are acceptable; the team picks one during Week 4. An optional `?format=json` returning `{ "url": "...", "expires_at": "..." }` can simplify this [P].

### 5.6 Post-MVP endpoints (proposed, not in baseline)
`GET /api/v1/generations` (history, UC-008, paginated) and `DELETE /api/v1/generations/{job_id}` (UC-010) — only if OD-10 approves.

## 6. Response structure conventions
- Timestamps ISO 8601 UTC. Field names `snake_case`.
- `result` is `null` unless `status='completed'`; `error` is `null` unless `status='failed'`.
- Unknown fields must be ignored by the frontend (forward compatibility).

## 7. HTTP status codes

| Code | Use |
|---|---|
| 200 | Successful read |
| 202 | Job accepted |
| 302 | Redirect to signed download URL |
| 401 | Missing/invalid/expired token |
| 404 | Resource missing or not owned |
| 409 | Asset not ready |
| 413 | Body too large |
| 422 | Validation error |
| 429 | Rate limit or queue full (`Retry-After` header) |
| 500 | Unexpected server error |
| 503 | Dependency unavailable (database, storage, GPU) |

## 8. Error format
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Prompt must be between 10 and 500 characters.",
    "details": [{ "field": "prompt", "issue": "too_short" }],
    "request_id": "req_8f2c1a"
  }
}
```
API error codes: `UNAUTHORIZED`, `NOT_FOUND`, `VALIDATION_ERROR`, `PAYLOAD_TOO_LARGE`, `RATE_LIMITED`, `QUEUE_FULL`, `ASSET_NOT_READY`, `SERVICE_UNAVAILABLE`, `INTERNAL_ERROR`.
Job failure codes (inside a job's `error`): `MODEL_INFERENCE_FAILED`, `OUT_OF_MEMORY`, `TEXTURE_FAILED`, `MESH_INVALID`, `EXPORT_FAILED`, `STORAGE_UPLOAD_FAILED`, `TIMEOUT`, `SERVER_RESTART`.
Messages are safe for display; never contain stack traces.

## 9. Job lifecycle

| Status | Meaning | Typical `progress` | Terminal |
|---|---|---|---|
| `queued` | Waiting for GPU slot | 0 | No |
| `processing` | Generation, UV, texture | 5–60 | No |
| `optimizing` | Clean, decimate, export, upload | 60–95 | No |
| `completed` | Asset ready | 100 | Yes |
| `failed` | Error | last value | Yes |

Transitions: `queued → processing → optimizing → completed`; any non-terminal → `failed`. Terminal states never change.

Polling guidance for the frontend: first poll immediately, then every 2 s; after 30 s switch to 5 s; stop at a terminal state; treat repeated network errors as "connection lost" and keep a manual refresh; stop after an overall cap (e.g., 15 minutes [P]) and show a timeout message.

## 10. File download and obtaining the GLB URL
1. When `status='completed'`, each status response includes `result.viewer_url`, a signed URL valid about 15 minutes [P].
2. The ModelViewer passes it to `useGLTF`.
3. If the load fails with 401/403 (expired), the frontend calls the status endpoint again for a fresh URL and retries once.
4. The raw storage path is never exposed.
5. Download uses `download_url` or the signed URL as in §5.5.

## 11. Field ownership

| Field | Produced by backend | Shown in frontend | Notes |
|---|---|---|---|
| `job_id` | Yes | Yes (internal) | Used for polling |
| `status`, `progress`, `stage_message` | Yes | Yes | StatusPanel |
| `prompt`, `quality` | Echo | Yes | |
| `created_at`, `started_at`, `completed_at` | Yes | Optional | Elapsed time |
| `result.polygon_count`, `vertex_count`, `file_size_bytes`, `has_texture` | Yes | Yes | Info panel |
| `result.viewer_url` | Yes (signed) | Used, not displayed | ModelViewer |
| `result.download_url` | Yes | Used | DownloadButton |
| `error.code`, `error.message` | Yes | Message shown, code for logic | |
| `user_id`, `selected_model`, storage path, metrics | Backend only | Never sent | |

## 12. CORS requirements
Allowed origins from configuration (dev: `http://localhost:5173`); methods `GET, POST, OPTIONS` (+ `DELETE` if approved); headers `Authorization, Content-Type`; no wildcard origin when credentials/tokens are used; preflight cached briefly.

## 13. API versioning
Path prefix `/api/v1`. Backward-compatible changes (new optional fields, new endpoints) stay in `v1`. Breaking changes require `/api/v2` and a documented migration. `GET /` reports the current version. This document and the Pydantic schemas change together via a pull request reviewed by both developers.

## 14. Cross-document alignment

| This contract | Matches |
|---|---|
| Statuses | PRD FR-005, Flow §13, DB `generation_jobs.status` |
| Prompt limits | PRD FR-002, DB check constraint (10–500) |
| `quality` values | PRD FR-003, DB check constraint |
| Error codes | TRD TR-ER-01, DB `error_code` |
| `result.*` counts | DB `generated_assets` columns |
| Auth and ownership | Security SEC-AU-*, SEC-AZ-*, DB RLS |
| Endpoints | README, Architecture §13, Flow, QA TC-004…011 |

## Assumptions and open questions
Auth in MVP (OD-04); download mechanism (redirect vs JSON) to settle in Week 4; rate-limit values (OD-11); history/delete (OD-10); final `quality` tier parameters (OD-12).
