# P08-02 — API endpoints, Pydantic schemas and generation service

**Category:** Python and FastAPI Backend · **Type:** impl

## 1. Purpose
Implement or verify the generation endpoints, schemas and service layer against the API contract.

## 2. When to Use
When building endpoints or after a contract change.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- API contract file
- Schema definitions

## 5. Prerequisites
- P08-01 completed
- P10-01 (contract verified)
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Senior Python Backend Engineer (FastAPI, Pydantic, async job systems), assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Implement POST/GET generation endpoints and the download endpoint using Pydantic models that match the actual contract.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/10-API-CONTRACT.md
- docs/06-DATABASE-SCHEMA.md
- api/ and schemas/ code

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Read the actual contract first; implement exactly it and list differences from the expected examples.
2. Use strict Pydantic models (forbid extra fields), prompt trimming and 10-500 limits, quality enum.
3. Keep route handlers thin; put logic in services; derive user_id from verified auth only.
4. Return 202 with job_id on creation; 404 for missing or foreign jobs; 409 if the asset is not ready.
5. Include type hints and OpenAPI descriptions.
6. Tests with a fake job service.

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
- Routes
- Schemas
- Service layer
- Tests

ACCEPTANCE CRITERIA
- Responses match contract examples
- Foreign IDs return 404
- Invalid input returns 422 with the error envelope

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
- Routes
- Schemas
- Service layer
- Tests

## 8. Acceptance Checklist
- [ ] Responses match contract examples
- [ ] Foreign IDs return 404
- [ ] Invalid input returns 422 with the error envelope
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P10-02 — Endpoint compatibility, response validation, error standardization and CORS](../10-API-DESIGN-AND-INTEGRATION/P10-02-endpoint-compatibility-response-validation-error-standardiza.md)
- [P08-04 — Backend unit tests, code review and refactoring](../08-PYTHON-AND-FASTAPI-BACKEND/P08-04-backend-unit-tests-code-review-and-refactoring.md)
- [P11-02 — Backend API, authorization and RLS security audit](../11-SECURITY-AND-VULNERABILITY-TESTING/P11-02-backend-api-authorization-and-rls-security-audit.md)

## 10. Common Mistakes and Warnings
- Never accept user_id from the request body.
- Do not block HTTP on generation.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
