# 09 — Quality Assurance and Testing Strategy

| Field | Value |
|---|---|
| Version | 0.1 |
| Status | Draft plan. **No test has been run; all Actual Result fields are "Not run"** |
| Scope | Testing for the PolyGen MVP |
| Related | [01-PRD](01-PRD.md), [07-Security](07-SECURITY-AND-VULNERABILITY-TESTING.md), [10-API](10-API-CONTRACT.md) |

## 1. QA objectives
Verify every Must requirement, confirm AI output is recognizable and technically valid, prevent regressions, and give an evidence-based release decision.

## 2. Testing scope
In scope: frontend, backend API, job pipeline, model adapter output, mesh/texture quality, GLB validity, Supabase persistence, security references. Out of scope: load beyond a few concurrent users, mobile devices, cloud deployment.

## 3. Testing methodology
Risk-based. Automated tests for logic and API; scripted benchmarks for AI/mesh quality; manual exploratory and visual checks for the viewer. Defects are tracked as GitHub Issues.

## 4. Unit testing
- **Backend (pytest):** prompt validator, status transitions, error-code mapping, path/ID validation, quality-tier config, mesh utility functions (counts, normalization).
- **Frontend (Vitest + React Testing Library):** PromptForm validation, `useGeneration` polling logic with fake timers, ErrorBanner rendering.

## 5. Integration testing
FastAPI + test database (dev Supabase project or local Postgres with the same migrations), worker with a **stub adapter** that returns a fixture mesh (fast, no GPU), storage upload to a test bucket, frontend against a mock server matching the API contract.

## 6. API testing
Contract tests for all five baseline endpoints: status codes, response shapes, error envelope, auth required, CORS. Tools: pytest + httpx; optional Postman/Newman collection.

## 7. Database testing
Migrations apply cleanly on an empty database; constraints reject invalid data (bad status, progress 101, prompt too short, failed without error code, foreign path); RLS tests with two users; index existence; cascade deletes.

## 8. AI model testing
Standard prompts (run per candidate model and quality tier):
1. A wooden chair.
2. A medieval sword with a blue sapphire.
3. A realistic ceramic coffee mug.
4. A red sports car.
5. An ancient stone castle.

Recorded per run: prompt compatibility, geometry recognizability (1–5 rubric by two reviewers), structural correctness, texture quality (1–5), polygon count, generation time per stage, peak GPU memory, export validity, GPU name/VRAM. **Results are measured, never assumed**; the 60 s target is compared against measured numbers only.

## 9. Mesh-quality testing
Check: invalid/degenerate faces, NaN vertices, missing normals, non-manifold edges, disconnected fragments, polygon count vs tier budget, UV range [0,1], UV overlap/stretch sanity, texture preserved after decimation, scale/orientation normalization.

## 10. Texture testing
Texture exists and has expected resolution; not a single flat color; seams visible/not (visual rubric); texture coordinates valid; base color renders on the model; roughness/metalness values present in the material.

## 11. GLB/GLTF validation
Khronos glTF Validator: zero errors; reload with Trimesh; load in the R3F viewer; import test in Blender (and Unity/Unreal if available — optional); file size under the configured cap; MIME `model/gltf-binary`.

## 12. Frontend testing
Prompt input limits; API calls (mocked and real); status display through all five states; model loading and expired-URL refresh; rotate/zoom/pan; lighting/HDRI; material rendering; download; responsive layout at desktop and tablet widths.

## 13. Browser testing
Latest Chrome, Edge, Firefox with WebGL2. Safari is not targeted [P].

## 14. End-to-end testing
Playwright or manual script: sign in (if enabled) → submit prompt → wait through statuses → view → rotate → download → verify file. Also: invalid prompt, forced backend failure, retry.

## 15. Performance testing
Benchmark log (see §8) plus: status endpoint latency under polling, viewer frame rate with the final mesh, VRAM release after job (no leak across 10 consecutive jobs). No numeric pass thresholds are asserted for generation time before benchmarking [D].

## 16. Reliability testing
Run 10 sequential jobs with the stub and real adapter; kill the server mid-job and verify `SERVER_RESTART` recovery; force OOM and confirm cleanup; fill queue to the cap and confirm `429`.

## 17. Regression testing
Automated suite on every pull request (unit + API + frontend unit); E2E smoke before merging to `main`; full matrix before release.

## 18. Security testing references
See the security matrix in [07-Security](07-SECURITY-AND-VULNERABILITY-TESTING.md) (SEC-* IDs). QA runs the automated ones in CI; the rest are scheduled in Week 4.

## 19. Test environments

| Environment | Purpose |
|---|---|
| Local dev (Windows 11 + WSL2, local GPU) | Real pipeline and benchmarks |
| Stub mode (no GPU) | CI and frontend/back-end integration |
| Supabase dev project | Schema, RLS, storage tests (separate from any future production project) |
| Test accounts | `user_a`, `user_b` (synthetic) |

## 20. Defect management
Severity: Blocker (cannot ship; data exposure; crash), Major (feature broken), Minor, Trivial. Each defect: ID, steps, expected/actual, environment, owner, fix PR, retest. Blockers/Majors reviewed in weekly checkpoint.

## 21. Release criteria
All Must test cases passed; no open Blocker/Critical/High defects; security matrix executed and recorded; glTF validator clean on accepted outputs; documentation updated; both developers sign off.

## QA test-case matrix

Actual Result for all rows: **Not run**. Status for all rows: **Not started**.

| ID | Module | Scenario | Preconditions | Test steps | Expected result | Priority |
|---|---|---|---|---|---|---|
| TC-001 | Frontend | Submit valid prompt | Backend up | Enter sword prompt, submit | Job created, StatusPanel shows queued | High |
| TC-002 | Frontend | Empty prompt | — | Submit empty | Inline error, no request | High |
| TC-003 | Frontend | Prompt over 500 chars | — | Paste 501 chars | Blocked or error shown | Medium |
| TC-004 | Backend | Valid creation | Auth ok | `POST /generations` | 202, `job_id`, status `queued` | High |
| TC-005 | Backend | Invalid quality | — | `quality="ultra"` | 422 with field error | Medium |
| TC-006 | Backend | Prompt too short | — | 3-char prompt | 422 | High |
| TC-007 | Backend | Unauthorized | No token | Call POST | 401 | High |
| TC-008 | Backend | Status lifecycle | Job exists | Poll until terminal | Sequence queued→processing→optimizing→completed (or failed) | High |
| TC-009 | Backend | Foreign job | User B token | GET A's job | 404 | High |
| TC-010 | Backend | Download before completion | Job processing | GET download | 409 | Medium |
| TC-011 | Backend | Download completed | Completed job | GET download | 302/URL to GLB, correct headers | High |
| TC-012 | Pipeline | Stub adapter happy path | Stub mode | Run job | `completed`, GLB stored, rows written | High |
| TC-013 | Pipeline | Real model: sword | GPU, model installed | Run prompt | Recognizable sword, valid GLB | High |
| TC-014 | Pipeline | Real model: chair | same | Run prompt | Recognizable chair | High |
| TC-015 | Pipeline | Real model: mug, car, castle | same | Run prompts | Results recorded with rubric | Medium |
| TC-016 | Pipeline | Forced inference error | Stub raises | Run job | `failed`, code set, server alive | High |
| TC-017 | Pipeline | CUDA OOM | Force large load | Run job | `failed` OUT_OF_MEMORY, VRAM released | High |
| TC-018 | Pipeline | Server restart mid-job | Job processing | Kill/restart | Job `failed` SERVER_RESTART | Medium |
| TC-019 | Pipeline | Timeout | Low timeout | Run job | `failed` TIMEOUT | Medium |
| TC-020 | Mesh | Degenerate faces removed | Fixture mesh | Run clean | Zero degenerate faces | High |
| TC-021 | Mesh | Decimation to budget | 500k-tri fixture | Run decimate | Triangles ≤ tier budget | High |
| TC-022 | Mesh | UV preserved | Textured fixture | Decimate + bake | UVs in [0,1], texture present | High |
| TC-023 | Mesh | Normals present | Fixture | Export | Valid normals | Medium |
| TC-024 | Texture | Texture applied | Mesh with UV | Run texture stage | Non-uniform image, correct size | High |
| TC-025 | Export | GLB validator | Exported GLB | Run validator | Zero errors | High |
| TC-026 | Export | Reload GLB | Exported GLB | Load with Trimesh | Loads, counts match metadata | Medium |
| TC-027 | Database | Constraints | Empty DB | Insert invalid rows | Rejected | High |
| TC-028 | Database | RLS cross-user | Two users | Query B's rows as A | Zero rows | Critical |
| TC-029 | Database | Persistence | Completed job | Read rows | Job, asset, file, metrics rows consistent | High |
| TC-030 | Storage | Private bucket | Object exists | Anonymous GET | Denied | Critical |
| TC-031 | Storage | Signed URL expiry | URL issued | Use after TTL | Denied | Medium |
| TC-032 | Viewer | Load GLB | Completed job | Open viewer | Model displays | High |
| TC-033 | Viewer | Rotate / zoom / pan | Model loaded | Mouse and touch | Camera moves smoothly | High |
| TC-034 | Viewer | Lighting / HDRI | Model loaded | Toggle environment | Lighting changes visible | Medium |
| TC-035 | Viewer | PBR rendering | Textured GLB | Inspect | Roughness/metalness visible | Medium |
| TC-036 | Viewer | Expired URL | Wait past TTL | Reload model | App fetches new URL and loads | Medium |
| TC-037 | Frontend | Failure display | Failed job | Poll | Clear message and Retry | High |
| TC-038 | Frontend | Retry | After failure | Click Retry | New job created | Medium |
| TC-039 | Frontend | Download | Completed job | Click Download | `model.glb` saved, opens in viewer | High |
| TC-040 | Browser | Chrome/Edge/Firefox | Build ready | Run E2E | Same behavior | Medium |
| TC-041 | E2E | Full flow | All components | Prompt → view → download | Success | High |
| TC-042 | Performance | VRAM leak | GPU | Run 10 jobs | VRAM returns to baseline | Medium |
| TC-043 | Performance | Benchmark log | GPU | Run 5 prompts × tiers | Timings and VRAM recorded | High |
| TC-044 | API | CORS | Browser | Request from allowed/disallowed origin | Allowed only | Medium |
| TC-045 | API | Rate limit | — | Burst POSTs | 429 with Retry-After | Medium |

## Release readiness checklist
- [ ] All Must requirements (FR-001 … FR-018 Must items) mapped to passing tests
- [ ] TC-013/014 produce recognizable assets on the chosen model
- [ ] Benchmark log completed with real numbers (no invented figures)
- [ ] glTF validator clean on all accepted outputs
- [ ] Security matrix executed; no open Critical/High findings
- [ ] RLS and private-bucket tests pass
- [ ] Service-role key absent from frontend bundle and Git history
- [ ] `.env.example` and setup instructions verified on a clean machine
- [ ] Documentation reflects the final decisions (OD-01…OD-12 resolved or recorded)
- [ ] Both developers sign off

## Requirement coverage

| Requirement | Test cases |
|---|---|
| FR-001/002 | TC-001–003, 006 |
| FR-004/005 | TC-004, 008 |
| FR-007 | TC-013–015 |
| FR-008/009 | TC-024, 035 |
| FR-010/011 | TC-020–023 |
| FR-012/013 | TC-012, 025, 029 |
| FR-014/015/016 | TC-032–034 |
| FR-017 | TC-011, 039 |
| FR-018/019 | TC-016, 037, 038 |
| FR-020 | TC-007, 009, 028 |
| NFR-003 | TC-017, 042 |
| NFR-004 | TC-009, 028, 030 |
