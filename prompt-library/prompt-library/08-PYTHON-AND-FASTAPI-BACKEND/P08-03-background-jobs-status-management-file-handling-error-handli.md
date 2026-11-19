# P08-03 — Background jobs, status management, file handling, error handling and logging

**Category:** Python and FastAPI Backend · **Type:** impl

## 1. Purpose
Implement the asynchronous execution path, asset file handling and consistent error and logging behavior.

## 2. When to Use
When wiring generation into the API.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Job manager design
- Storage decision (Supabase Storage or local)

## 5. Prerequisites
- P08-02 completed
- P05-02 design
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Senior Python Backend Engineer (FastAPI, Pydantic, async job systems), assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Connect the endpoint to a background worker with status updates, typed errors, safe file paths and logging.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/03-APPLICATION-ARCHITECTURE.md (async jobs, errors)
- services/
- pipeline/

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Implement the worker consuming queued jobs one at a time and updating status through the job manager.
2. Define error classes mapped to codes (MODEL_INFERENCE_FAILED, OUT_OF_MEMORY, TEXTURE_FAILED, MESH_INVALID, EXPORT_FAILED, STORAGE_UPLOAD_FAILED, TIMEOUT, SERVER_RESTART).
3. File handling: UUID-based paths, per-job temp directories, size caps, cleanup, no prompt-derived names.
4. Logging: structured, with job_id and request_id; no tokens, keys or full prompts at info level.
5. Test with the stub adapter: success path, forced failure, cleanup.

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

TESTING AND VERIFICATION REQUIREMENTS
- Run the relevant tests or commands where it is safe, and show the real output.
- If something cannot be run (no GPU, no credentials, no network), say it was NOT verified.
- Do not weaken tests or assertions to obtain a pass.

EXPECTED OUTPUTS
- Worker
- Error classes
- File utilities
- Tests

ACCEPTANCE CRITERIA
- Failures never leave jobs stuck
- Temp files cleaned
- Logs contain no secrets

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
- Worker
- Error classes
- File utilities
- Tests

## 8. Acceptance Checklist
- [ ] Failures never leave jobs stuck
- [ ] Temp files cleaned
- [ ] Logs contain no secrets
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P05-02 — Generation jobs, state management, intermediate files and failure recovery](../05-TEXT-TO-3D-GENERATION/P05-02-generation-jobs-state-management-intermediate-files-and-fail.md)
- [P09-03 — FastAPI-Supabase integration: generation records, asset metadata, Storage and Auth](../09-SUPABASE-AND-POSTGRESQL/P09-03-fastapi-supabase-integration-generation-records-asset-metada.md)
- [P13-04 — FastAPI, Supabase, SQL, migration and API integration errors](../13-DEBUGGING-AND-ERROR-HANDLING/P13-04-fastapi-supabase-sql-migration-and-api-integration-errors.md)

## 10. Common Mistakes and Warnings
- Swallowed exceptions leave jobs in processing forever.
- Do not log JWTs.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
