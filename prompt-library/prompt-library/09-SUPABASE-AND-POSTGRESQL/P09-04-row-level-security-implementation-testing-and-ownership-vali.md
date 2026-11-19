# P09-04 — Row Level Security implementation, testing and ownership validation

**Category:** Supabase and PostgreSQL · **Type:** test

## 1. Purpose
Implement RLS policies and prove, with two test users, that ownership isolation works.

## 2. When to Use
After migrations exist and before any release.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Two test accounts
- Dev Supabase project

## 5. Prerequisites
- P09-02 completed
- Auth available for test users
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Database Architect and Supabase/PostgreSQL security engineer, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Create policy SQL for review, then provide and run (only on a dev project, with approval) tests that confirm cross-user access fails.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/06-DATABASE-SCHEMA.md (RLS)
- docs/07-SECURITY-AND-VULNERABILITY-TESTING.md (SEC-SB tests)

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. List every table and confirm RLS is enabled; metrics have no client policy.
2. Draft select-own policies and storage folder policy; no client write policies.
3. Write SQL or pytest tests: user A cannot read B's jobs, assets, files or storage objects; anonymous cannot read private objects; client insert/update denied.
4. Run only after I approve the target project; report real outputs.
5. Document that backend service-role queries still require explicit owner filters and test them (SEC-AZ-01..04).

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
- Policy SQL
- RLS test suite
- Results report

ACCEPTANCE CRITERIA
- Cross-user reads return zero rows
- Private bucket denies anonymous access
- Results are observed outputs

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
- Policy SQL
- RLS test suite
- Results report

## 8. Acceptance Checklist
- [ ] Cross-user reads return zero rows
- [ ] Private bucket denies anonymous access
- [ ] Results are observed outputs
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P11-02 — Backend API, authorization and RLS security audit](../11-SECURITY-AND-VULNERABILITY-TESTING/P11-02-backend-api-authorization-and-rls-security-audit.md)
- [P12-01 — Backend, API and database tests](../12-TESTING-AND-QUALITY-ASSURANCE/P12-01-backend-api-and-database-tests.md)
- [P13-04 — FastAPI, Supabase, SQL, migration and API integration errors](../13-DEBUGGING-AND-ERROR-HANDLING/P13-04-fastapi-supabase-sql-migration-and-api-integration-errors.md)

## 10. Common Mistakes and Warnings
- RLS tests using the service role prove nothing.
- A missing policy denies access by default; a permissive one leaks silently.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
