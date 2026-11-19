# P09-03 — FastAPI-Supabase integration: generation records, asset metadata, Storage and Auth

**Category:** Supabase and PostgreSQL · **Type:** impl

## 1. Purpose
Integrate FastAPI with Supabase PostgreSQL, and with Storage and Auth only where approved.

## 2. When to Use
When persisting jobs and assets or enabling authentication.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Supabase project URL and keys (as environment variables, never pasted)
- Decision on Auth and Storage (OD-04, OD-05)

## 5. Prerequisites
- Migrations applied to a dev project
- P08-03 completed
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Database Architect and Supabase/PostgreSQL security engineer, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Implement database access, storage upload, signed URL creation and JWT verification with explicit ownership checks.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/06-DATABASE-SCHEMA.md
- docs/03-APPLICATION-ARCHITECTURE.md (Supabase)
- services/
- .env.example

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Read keys only from environment variables; the service-role key stays server-side and out of logs and frontend.
2. Implement repositories for generation_jobs, generated_assets, asset_files and generation_metrics; every query filters by the verified user_id.
3. If Storage is approved: private bucket, path user_id/job_id/model.glb, upload after validation, signed URLs with short TTL; otherwise use the local fallback behind the same interface.
4. If Auth is approved: verify JWT signature, expiry and audience; take user_id from sub only.
5. Write completion rows in a safe order; handle storage failure by failing the job.
6. Test against a dev project or mocks and state which.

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
- Repositories
- Storage service
- Auth verification
- Tests

ACCEPTANCE CRITERIA
- No service-role key in code or logs
- Foreign IDs return nothing
- Storage objects are private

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
- Repositories
- Storage service
- Auth verification
- Tests

## 8. Acceptance Checklist
- [ ] No service-role key in code or logs
- [ ] Foreign IDs return nothing
- [ ] Storage objects are private
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P09-04 — Row Level Security implementation, testing and ownership validation](../09-SUPABASE-AND-POSTGRESQL/P09-04-row-level-security-implementation-testing-and-ownership-vali.md)
- [P10-02 — Endpoint compatibility, response validation, error standardization and CORS](../10-API-DESIGN-AND-INTEGRATION/P10-02-endpoint-compatibility-response-validation-error-standardiza.md)
- [P11-02 — Backend API, authorization and RLS security audit](../11-SECURITY-AND-VULNERABILITY-TESTING/P11-02-backend-api-authorization-and-rls-security-audit.md)

## 10. Common Mistakes and Warnings
- The service role bypasses RLS, so backend checks are mandatory.
- Do not assume Auth or Storage is configured.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
