# P08-01 — Backend architecture implementation and FastAPI project setup

**Category:** Python and FastAPI Backend · **Type:** impl

## 1. Purpose
Create or extend the backend project structure, configuration, logging and app factory according to the documented architecture.

## 2. When to Use
At project start or when restructuring the backend.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Existing backend tree
- Chosen configuration approach

## 5. Prerequisites
- P01-01 completed
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Senior Python Backend Engineer (FastAPI, Pydantic, async job systems), assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Set up a maintainable FastAPI structure (api, core, schemas, services, pipeline, adapters, texture, meshops) without duplicating existing code.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/03-APPLICATION-ARCHITECTURE.md
- docs/02-TRD.md
- backend/ source tree
- .env.example
- .gitignore

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Inspect existing layout; propose the smallest change to match the documented structure.
2. Implement settings from environment variables with python-dotenv/Pydantic settings; commit .env.example only.
3. Configure structured logging with request and job IDs; exclude secrets and tokens.
4. Add CORS from configuration, a central exception handler producing the standard error envelope, and GET / and GET /health.
5. Add a dev-only AUTH_MODE guard that refuses to start in production configuration.
6. Add smoke tests for / and /health.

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
- Project structure
- Settings and logging
- Smoke tests

ACCEPTANCE CRITERIA
- App starts with Uvicorn
- No secrets committed
- Health endpoint tested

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
- Project structure
- Settings and logging
- Smoke tests

## 8. Acceptance Checklist
- [ ] App starts with Uvicorn
- [ ] No secrets committed
- [ ] Health endpoint tested
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P08-02 — API endpoints, Pydantic schemas and generation service](../08-PYTHON-AND-FASTAPI-BACKEND/P08-02-api-endpoints-pydantic-schemas-and-generation-service.md)
- [P08-03 — Background jobs, status management, file handling, error handling and logging](../08-PYTHON-AND-FASTAPI-BACKEND/P08-03-background-jobs-status-management-file-handling-error-handli.md)
- [P10-01 — API architecture review and contract design](../10-API-DESIGN-AND-INTEGRATION/P10-01-api-architecture-review-and-contract-design.md)

## 10. Common Mistakes and Warnings
- Do not move working code without a reason.
- Heavy model imports must be lazy.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
