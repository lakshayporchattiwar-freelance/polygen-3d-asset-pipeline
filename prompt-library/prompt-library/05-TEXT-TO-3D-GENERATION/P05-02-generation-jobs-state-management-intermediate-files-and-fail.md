# P05-02 — Generation jobs, state management, intermediate files and failure recovery

**Category:** Text-to-3D Generation · **Type:** impl

## 1. Purpose
Implement the job queue, status state machine, intermediate-file handling and recovery after failures or restarts.

## 2. When to Use
When building the background worker or fixing stuck jobs.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Job schema
- Current worker code

## 5. Prerequisites
- P05-01 or P08-01 completed
- generation_jobs schema available
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Senior AI Engineer and Python Backend Architect, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Implement queued -> processing -> optimizing -> completed/failed transitions with persistence, queue limits, restart recovery and temp-file cleanup.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/04-APPLICATION-FLOW.md (job lifecycle)
- docs/06-DATABASE-SCHEMA.md (generation_jobs)
- docs/10-API-CONTRACT.md
- services/job_manager

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Enforce legal transitions in one place; terminal states are immutable.
2. Persist status and progress to PostgreSQL at each stage boundary; write completed_at last, after storage upload succeeds.
3. Cap the queue and per-user active jobs; return 429 when exceeded.
4. On startup mark leftover processing/optimizing jobs failed with SERVER_RESTART; optionally re-enqueue queued jobs.
5. Clean per-job temp files in finally; keep failed-job artifacts only if explicitly configured.
6. Test transitions, restart recovery and cleanup.

SCOPE BOUNDARY
- This is Lakshay's AI/backend/3D/database/integration work. Do not write React components, Three.js/React Three Fiber viewer code or other frontend implementation (Archita's work). You may specify, test and document the backend side of the API contract.

CODE QUALITY RULES
- Preserve working code; avoid unnecessary refactoring; follow the existing architecture.
- Use meaningful names, type hints where appropriate, appropriate error handling and consistent logging.
- Avoid unnecessary dependencies; keep functions small and reusable; do not create duplicate implementations.

GIT SAFETY
- Work on the correct branch; never switch branches without asking.
- Never force-push, delete branches, rewrite shared history or overwrite other developers' changes.
- Never commit secrets; never push automatically; never merge without my explicit authorization.

DATABASE SAFETY
- Never expose service-role credentials; never place secrets in frontend code, logs or output.
- Keep GLB binaries out of PostgreSQL rows; store storage paths and metadata only.
- Apply RLS where applicable and verify authorization server-side from the verified identity.
- Never execute destructive SQL (DROP, TRUNCATE, unscoped DELETE/UPDATE) and never change production data without my explicit approval.
- Align with docs/06-DATABASE-SCHEMA.md and the actual schema; do not assume Supabase Auth or Storage is configured.

TESTING AND VERIFICATION REQUIREMENTS
- Run the relevant tests or commands where it is safe, and show the real output.
- If something cannot be run (no GPU, no credentials, no network), say it was NOT verified.
- Do not weaken tests or assertions to obtain a pass.

EXPECTED OUTPUTS
- Job manager
- Recovery logic
- Tests

ACCEPTANCE CRITERIA
- Illegal transitions are rejected
- Restart leaves no job stuck
- Temp files are removed

COMPLETION REPORT
At the end, give a completion report listing:
1. What was investigated.
2. Files created.
3. Files modified.
4. Functionality implemented or findings produced.
5. Tests/commands executed.
6. Actual results (paste real output; do not paraphrase success).
7. Known limitations and Unknowns.
8. Outstanding tasks.
9. Recommended next step.
Never claim implementation or test success without evidence.
```

## 7. Expected Deliverables
- Job manager
- Recovery logic
- Tests

## 8. Acceptance Checklist
- [ ] Illegal transitions are rejected
- [ ] Restart leaves no job stuck
- [ ] Temp files are removed
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P08-03 — Background jobs, status management, file handling, error handling and logging](../08-PYTHON-AND-FASTAPI-BACKEND/P08-03-background-jobs-status-management-file-handling-error-handli.md)
- [P09-03 — FastAPI-Supabase integration: generation records, asset metadata, Storage and Auth](../09-SUPABASE-AND-POSTGRESQL/P09-03-fastapi-supabase-integration-generation-records-asset-metada.md)
- [P12-03 — End-to-end, recovery, regression and performance testing, QA report and release readiness](../12-TESTING-AND-QUALITY-ASSURANCE/P12-03-end-to-end-recovery-regression-and-performance-testing-qa-re.md)

## 10. Common Mistakes and Warnings
- In-memory queues lose jobs on restart; the database is the source of truth.
- Do not mark completed before the asset is stored.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
