# 05 — User Use Cases

| Field | Value |
|---|---|
| Version | 0.1 |
| Status | Draft for review |
| Scope | Actor definitions and use cases for the PolyGen MVP |
| Related | [01-PRD](01-PRD.md), [04-Flow](04-APPLICATION-FLOW.md), [10-API](10-API-CONTRACT.md) |

Tags: **[C]** confirmed · **[P]** proposed · **[D]** pending.

## 1. Actor definitions

| Actor | Type | Description |
|---|---|---|
| User / 3D Creator | Primary | Enters prompts, views and downloads assets |
| PolyGen Frontend | System | React app: PromptForm, StatusPanel, ModelViewer, DownloadButton |
| FastAPI Backend | System | Validation, jobs, orchestration, signed URLs |
| Generative AI Engine | System | Model adapter and GPU inference |
| 3D Processing Engine | System | Texture Engine, Mesh Processor, GLB Exporter |
| Supabase | System | PostgreSQL, Auth [P], Storage [P] |
| Administrator | Future [P] | Not part of the MVP; could manage users, quotas, models |

## 2. User goals
Get a usable 3D asset from a sentence; understand progress; inspect it; export a standard file; recover from failures; keep assets private.

## 3. Use-case diagram

```mermaid
flowchart LR
    U(["User / 3D Creator"])
    subgraph PolyGen["PolyGen system"]
        UC1["UC-001 Access PolyGen"]
        UC2["UC-002 Create generation request"]
        UC3["UC-003 Generate 3D asset"]
        UC4["UC-004 Check generation status"]
        UC5["UC-005 View generated model"]
        UC6["UC-006 Rotate and zoom"]
        UC7["UC-007 Download asset"]
        UC8["UC-008 View history (optional)"]
        UC9["UC-009 Handle failed generation"]
        UC10["UC-010 Manage asset (optional)"]
    end
    FE(["PolyGen Frontend"])
    API(["FastAPI Backend"])
    AI(["Generative AI Engine"])
    PE(["3D Processing Engine"])
    SB(["Supabase"])
    U --- UC1
    U --- UC2
    U --- UC4
    U --- UC5
    U --- UC6
    U --- UC7
    U --- UC8
    U --- UC9
    U --- UC10
    UC1 -.-> FE
    UC2 -.-> API
    UC3 -.-> AI
    UC3 -.-> PE
    UC3 -.-> SB
    UC4 -.-> API
    UC5 -.-> FE
    UC7 -.-> SB
    UC8 -.-> SB
    UC10 -.-> SB
```

## 4. Use-case descriptions

### UC-001: Access PolyGen — Must
- **Actors:** User, Frontend, Supabase Auth [P]
- **Preconditions:** Browser with WebGL2; backend reachable.
- **Main flow:** 1. User opens the app. 2. Frontend checks `/health`. 3. If auth enabled, user signs in. 4. Dashboard displays.
- **Alternative:** 2a. Backend unreachable → banner "Service unavailable". 3a. Invalid credentials → error, retry.
- **Errors:** Expired token → re-authenticate.
- **Postconditions:** User is on the dashboard with a valid identity (or dev user).
- **Dependencies:** FR-020 (auth), NFR-006.

### UC-002: Create a generation request — Must
- **Actors:** User, Frontend, FastAPI, Supabase
- **Preconditions:** UC-001 complete; no active job for the user [P].
- **Main flow:** 1. User types prompt, selects quality. 2. Frontend sends `POST /api/v1/generations`. 3. Backend validates and inserts a `queued` job. 4. Backend returns `job_id`.
- **Alternative:** 2a. Client-side validation fails → inline message. 3a. Server rejects (422) → field errors shown.
- **Errors:** 401 unauthorized; 429 queue full or rate limit; 413 oversized body.
- **Postconditions:** A `generation_jobs` row exists in `queued`.
- **Dependencies:** FR-001–FR-004.

### UC-003: Generate 3D asset — Must
- **Actors:** FastAPI Worker, Generative AI Engine, 3D Processing Engine, Supabase
- **Preconditions:** Job `queued`; GPU available.
- **Main flow:** 1. Worker sets `processing`. 2. Adapter generates raw mesh. 3. Mesh validated and cleaned. 4. Texture applied. 5. Status `optimizing`; decimate. 6. GLB exported and validated. 7. Uploaded to storage. 8. Asset rows and metrics saved. 9. Status `completed`.
- **Alternative:** 4a. Variant A (native texture) skips synthesis. 
- **Errors:** OOM, inference exception, invalid mesh, export or upload failure, timeout → UC-009.
- **Postconditions:** `generated_assets` + `asset_files` rows; GLB in private bucket; job `completed`.
- **Dependencies:** FR-007–FR-013.

### UC-004: Check generation status — Must
- **Main flow:** Frontend polls `GET /api/v1/generations/{job_id}`; backend verifies ownership and returns status/progress; StatusPanel updates; polling stops at a terminal state.
- **Alternative:** Job not found or not owned → 404.
- **Errors:** Network failure → retry with backoff; show "connection lost" after repeated failures.
- **Postconditions:** UI reflects current state.
- **Dependencies:** FR-005, FR-006.

### UC-005: View generated 3D model — Must
- **Preconditions:** Job `completed`.
- **Main flow:** 1. Status returns `viewer_url`. 2. ModelViewer loads GLB. 3. Camera fits the model; lighting and environment applied.
- **Alternative:** URL expired → refetch status, retry once.
- **Errors:** GLB fails to parse → error panel, offer download or retry.
- **Postconditions:** Model displayed.
- **Dependencies:** FR-014, FR-016.

### UC-006: Rotate and zoom model — Must
- **Main flow:** User drags to orbit, scrolls/pinches to zoom, right-drag to pan; optional reset-view button.
- **Alternative:** Touch gestures on tablets.
- **Postconditions:** Camera state changes only in the browser; nothing is saved.
- **Dependencies:** FR-015.

### UC-007: Download generated asset — Must
- **Preconditions:** Job `completed`; user owns the asset.
- **Main flow:** User clicks Download → `GET .../download` → backend authorizes → signed URL → browser saves `model.glb`.
- **Errors:** 404 (not found/not owner); 409 (asset not ready); storage error → message and retry.
- **Postconditions:** File on user's device.
- **Dependencies:** FR-017.

### UC-008: View generation history — Could [P, OD-10]
- **Main flow:** User opens History; frontend requests the user's jobs (endpoint to be added post-MVP: `GET /api/v1/generations`); list shows prompt, status, date; selecting an item opens UC-005.
- **Postconditions:** None. **Dependencies:** FR-021.

### UC-009: Handle failed generation — Must
- **Main flow:** Status returns `failed` with `error.code` and message; StatusPanel shows a readable message; user clicks Retry which starts UC-002 with the same prompt.
- **Alternative:** Repeated failure → suggest simpler prompt or `draft` quality.
- **Postconditions:** Failed job retained with error details; GPU memory released.
- **Dependencies:** FR-018, FR-019.

### UC-010: Manage generated asset — Could [P, OD-10]
- **Main flow:** User selects Delete; frontend calls a delete endpoint (post-MVP); backend verifies ownership, deletes storage object and rows (job row retained or removed per retention policy [D, OD-08]).
- **Errors:** Storage delete fails → rows kept, retry later.
- **Dependencies:** FR-022.

## 5. Functional dependencies

| Use case | Depends on |
|---|---|
| UC-002 | UC-001 |
| UC-003 | UC-002 |
| UC-004 | UC-002 |
| UC-005 | UC-003, UC-004 |
| UC-006 | UC-005 |
| UC-007 | UC-003 |
| UC-008 | UC-001 and persistence |
| UC-009 | UC-003 |
| UC-010 | UC-003 |

## 6. Priorities

| Priority | Use cases |
|---|---|
| Must | UC-001 (without auth in dev mode), UC-002, UC-003, UC-004, UC-005, UC-006, UC-007, UC-009 |
| Could | UC-008, UC-010 |

## Open questions
Auth in MVP (OD-04); history and deletion in MVP (OD-10); retention (OD-08).
