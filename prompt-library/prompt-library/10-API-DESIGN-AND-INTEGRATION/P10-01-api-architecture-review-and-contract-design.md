# P10-01 — API architecture review and contract design

**Category:** API Design and Integration · **Type:** review

## 1. Purpose
Verify the actual API contract and design or amend it jointly with the frontend owner, from the backend side.

## 2. When to Use
Before implementing endpoints and whenever the contract changes.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Current contract document
- Backend routes
- Requested change

## 5. Prerequisites
- Contract document exists
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: API Architect and Integration Engineer, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Compare the contract with the implementation and database, and prepare a versioned contract proposal for review by Archita.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/10-API-CONTRACT.md
- docs/06-DATABASE-SCHEMA.md
- docs/04-APPLICATION-FLOW.md
- api/ routes and schemas

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Treat POST /api/v1/generations, GET /api/v1/generations/{job_id} and GET .../download as expected examples; verify the actual contract and code.
2. Check statuses, fields, error codes, status codes, auth requirements and ownership semantics for consistency with PRD, flow and database.
3. Classify any change as backward compatible or breaking; breaking changes require a new version.
4. Produce a change proposal with before/after JSON examples and a note for the frontend owner; do not edit her code.
5. List open questions.

SCOPE BOUNDARY
- This is Lakshay's AI/backend/3D/database/integration work. Do not write React components, Three.js/React Three Fiber viewer code or other frontend implementation (Archita's work). You may specify, test and document the backend side of the API contract.

GIT SAFETY
- Work on the correct branch; never switch branches without asking.
- Never force-push, delete branches, rewrite shared history or overwrite other developers' changes.
- Never commit secrets; never push automatically; never merge without my explicit authorization.

MODIFICATION POLICY
This is a read-and-report task unless the instructions explicitly say to create or edit a file. Do not modify application source code. Do not install dependencies, download checkpoints, run migrations, commit or push.

TESTING AND VERIFICATION REQUIREMENTS
- Run the relevant tests or commands where it is safe, and show the real output.
- If something cannot be run (no GPU, no credentials, no network), say it was NOT verified.
- Do not weaken tests or assertions to obtain a pass.

EXPECTED OUTPUTS
- Contract review
- Change proposal with examples

ACCEPTANCE CRITERIA
- Differences between contract and code are listed
- Breaking changes flagged
- No frontend code was changed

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
- Contract review
- Change proposal with examples

## 8. Acceptance Checklist
- [ ] Differences between contract and code are listed
- [ ] Breaking changes flagged
- [ ] No frontend code was changed
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P10-02 — Endpoint compatibility, response validation, error standardization and CORS](../10-API-DESIGN-AND-INTEGRATION/P10-02-endpoint-compatibility-response-validation-error-standardiza.md)
- [P08-02 — API endpoints, Pydantic schemas and generation service](../08-PYTHON-AND-FASTAPI-BACKEND/P08-02-api-endpoints-pydantic-schemas-and-generation-service.md)
- [P15-02 — Documentation updates, Mermaid diagrams and technical decision records](../15-TECHNICAL-DOCUMENTATION-AND-ARCHITECTURE/P15-02-documentation-updates-mermaid-diagrams-and-technical-decisio.md)

## 10. Common Mistakes and Warnings
- Changing a field name silently breaks the frontend.
- Ask Archita to confirm contract changes before merging them.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
