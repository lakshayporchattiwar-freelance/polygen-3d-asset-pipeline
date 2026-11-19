# P10-03 — API and complete system integration testing

**Category:** API Design and Integration · **Type:** test

## 1. Purpose
Test the full backend path and verify GLB availability for the frontend, from the backend side.

## 2. When to Use
After endpoints and pipeline work, and before every demo or release.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Running backend
- Test accounts
- Standard prompts

## 5. Prerequisites
- P10-02 completed
- A working or stub pipeline
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: API Architect and Integration Engineer, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Run scripted integration tests that create a job, poll it, fetch the signed GLB URL, download the file and validate it, and diagnose integration failures.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/09-QA-AND-TEST-PLAN.md (TC matrix)
- docs/10-API-CONTRACT.md
- tests/

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Write a script using httpx covering create, poll to terminal, result URL fetch, download endpoint, and failure cases.
2. Verify the GLB URL is reachable without extra headers, expires as designed and is refreshable through the status endpoint.
3. Verify the file with the glTF validator and Trimesh reload.
4. For frontend problems, reproduce with curl or httpx first; check CORS, content types and expiry before blaming the frontend; report findings to Archita rather than editing her code.
5. Report real results by test ID.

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
- Integration test script
- Results report
- Defect list

ACCEPTANCE CRITERIA
- End-to-end path executed with observed output
- GLB downloaded and validated
- Failures include evidence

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
- Integration test script
- Results report
- Defect list

## 8. Acceptance Checklist
- [ ] End-to-end path executed with observed output
- [ ] GLB downloaded and validated
- [ ] Failures include evidence
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P12-03 — End-to-end, recovery, regression and performance testing, QA report and release readiness](../12-TESTING-AND-QUALITY-ASSURANCE/P12-03-end-to-end-recovery-regression-and-performance-testing-qa-re.md)
- [P13-04 — FastAPI, Supabase, SQL, migration and API integration errors](../13-DEBUGGING-AND-ERROR-HANDLING/P13-04-fastapi-supabase-sql-migration-and-api-integration-errors.md)
- [P17-01 — Technical demonstration preparation and architecture, pipeline and design explanations](../17-TECHNICAL-DEMO-AND-PRESENTATION/P17-01-technical-demonstration-preparation-and-architecture-pipelin.md)

## 10. Common Mistakes and Warnings
- Passing mocks does not prove the real pipeline works.
- Signed URL expiry can look like a viewer bug.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
