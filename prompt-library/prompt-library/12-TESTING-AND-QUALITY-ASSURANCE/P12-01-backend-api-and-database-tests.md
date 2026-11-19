# P12-01 — Backend, API and database tests

**Category:** Testing and Quality Assurance · **Type:** test

## 1. Purpose
Generate and run backend unit tests, API integration tests and database constraint/RLS tests.

## 2. When to Use
While developing backend features and before each merge.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Target modules
- Test environment details

## 5. Prerequisites
- Backend code exists
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: QA Architect and Python test engineer, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Write pytest tests for validators, state machine, error mapping, endpoints and database constraints, using a stub adapter, and run them.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/09-QA-AND-TEST-PLAN.md
- tests/
- docs/06-DATABASE-SCHEMA.md
- docs/10-API-CONTRACT.md

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Inspect existing tests and conventions; extend them.
2. Cover validation limits, legal and illegal status transitions, ownership (404 on foreign IDs), error envelope, constraint violations and RLS checks on a dev database.
3. Use fixtures and a stub adapter; no GPU needed.
4. Run the suite; paste actual output; separate failing tests from tests not run.
5. Do not weaken assertions to make tests pass.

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
- Test files
- Run output
- Coverage gaps

ACCEPTANCE CRITERIA
- Suite executed and output shown
- Tests map to TC IDs where applicable
- No test depends on a GPU unless marked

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
- Test files
- Run output
- Coverage gaps

## 8. Acceptance Checklist
- [ ] Suite executed and output shown
- [ ] Tests map to TC IDs where applicable
- [ ] No test depends on a GPU unless marked
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P12-02 — AI inference, mesh, texture and GLB validation tests](../12-TESTING-AND-QUALITY-ASSURANCE/P12-02-ai-inference-mesh-texture-and-glb-validation-tests.md)
- [P12-03 — End-to-end, recovery, regression and performance testing, QA report and release readiness](../12-TESTING-AND-QUALITY-ASSURANCE/P12-03-end-to-end-recovery-regression-and-performance-testing-qa-re.md)
- [P08-04 — Backend unit tests, code review and refactoring](../08-PYTHON-AND-FASTAPI-BACKEND/P08-04-backend-unit-tests-code-review-and-refactoring.md)

## 10. Common Mistakes and Warnings
- Mocked databases cannot prove RLS.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
