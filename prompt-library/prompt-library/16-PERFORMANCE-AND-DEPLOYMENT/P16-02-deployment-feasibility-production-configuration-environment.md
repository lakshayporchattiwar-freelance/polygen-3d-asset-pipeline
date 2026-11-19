# P16-02 — Deployment feasibility, production configuration, environment review and recovery planning

**Category:** Performance and Deployment · **Type:** research

## 1. Purpose
Assess deployment options and production readiness without assuming infrastructure has been chosen.

## 2. When to Use
When planning beyond local development.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Target constraints (budget, GPU access)
- Current configuration

## 5. Prerequisites
- Working local system
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Performance Engineer for GPU inference and backend systems, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Produce a deployment feasibility analysis, production configuration checklist, environment-variable review and backup/recovery plan.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/02-TRD.md (deployment)
- .env.example
- requirements files
- Supabase configuration notes

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. List options (local only, single GPU server, cloud GPU) with costs and risks as questions, not facts; verify current pricing from official sources if cited.
2. Production checklist: AUTH_MODE guard, CORS, docs endpoints off, rate limits, HTTPS, logging, secrets management, GPU worker not publicly exposed.
3. Environment variables: list names and purpose, where each is used, and which must never reach the frontend; never print values.
4. Backup and recovery: database backups, migration reproducibility, asset regeneration limits, restart recovery.
5. Readiness verdict with blockers.

SCOPE BOUNDARY
- This is Lakshay's AI/backend/3D/database/integration work. Do not write React components, Three.js/React Three Fiber viewer code or other frontend implementation (Archita's work). You may specify, test and document the backend side of the API contract.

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

MODIFICATION POLICY
This is a read-and-report task unless the instructions explicitly say to create or edit a file. Do not modify application source code. Do not install dependencies, download checkpoints, run migrations, commit or push.

TESTING AND VERIFICATION REQUIREMENTS
- Run the relevant tests or commands where it is safe, and show the real output.
- If something cannot be run (no GPU, no credentials, no network), say it was NOT verified.
- Do not weaken tests or assertions to obtain a pass.

EXPECTED OUTPUTS
- Feasibility analysis
- Production checklist
- Env var review
- Recovery plan

ACCEPTANCE CRITERIA
- No secret values appear
- Unknown infrastructure is labeled Pending
- Blockers listed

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
- Feasibility analysis
- Production checklist
- Env var review
- Recovery plan

## 8. Acceptance Checklist
- [ ] No secret values appear
- [ ] Unknown infrastructure is labeled Pending
- [ ] Blockers listed
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P11-03 — Prompt abuse, file security, secrets, dependency and logging audit](../11-SECURITY-AND-VULNERABILITY-TESTING/P11-03-prompt-abuse-file-security-secrets-dependency-and-logging-au.md)
- [P12-03 — End-to-end, recovery, regression and performance testing, QA report and release readiness](../12-TESTING-AND-QUALITY-ASSURANCE/P12-03-end-to-end-recovery-regression-and-performance-testing-qa-re.md)
- [P15-02 — Documentation updates, Mermaid diagrams and technical decision records](../15-TECHNICAL-DOCUMENTATION-AND-ARCHITECTURE/P15-02-documentation-updates-mermaid-diagrams-and-technical-decisio.md)

## 10. Common Mistakes and Warnings
- Do not expose inference endpoints publicly without authentication, rate limiting and size limits.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
