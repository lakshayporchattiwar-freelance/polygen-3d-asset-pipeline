# P01-02 — Requirements to engineering tasks, roadmap and sprint plan

**Category:** Technical Project Management · **Type:** research

## 1. Purpose
Turn requirements and the four-week plan into a dependency-ordered task list, personal roadmap and weekly sprint plan for Lakshay's modules only.

## 2. When to Use
At the start of the project, at each week boundary, or after a scope change.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Current week number
- Completed work summary
- Known blockers

## 5. Prerequisites
- P01-01 completed or equivalent knowledge
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Senior Technical Project Lead and Software Architect, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Create a task breakdown, personal roadmap and sprint plan covering only AI, backend, 3D processing, database, integration and quality work owned by Lakshay.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/01-PRD.md
- docs/02-TRD.md
- docs/03-APPLICATION-ARCHITECTURE.md
- docs/08-PHASES-AND-TIMELINE.md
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
1. Analyze requirement IDs (FR-xxx, NFR-xxx) and map each to technical tasks with an owner of Lakshay or 'boundary: API contract'.
2. Order tasks by dependency; mark which can run in parallel with the frontend using a mock or sample GLB.
3. Estimate effort as small, medium or large with stated assumptions; do not invent calendar dates.
4. Produce a sprint plan for the requested week with goals, tasks, risks, exit criteria and review checkpoint.
5. Flag tasks that depend on pending decisions (GPU, model, Supabase Auth/Storage, texture approach).
6. Exclude React and Three.js viewer implementation tasks; list them only as dependencies owned by Archita.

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
- Task breakdown table
- Roadmap
- Sprint plan
- Dependency list

ACCEPTANCE CRITERIA
- Each task traces to a requirement ID
- Pending decisions are flagged
- No frontend tasks are assigned to Lakshay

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
- Task breakdown table
- Roadmap
- Sprint plan
- Dependency list

## 8. Acceptance Checklist
- [ ] Each task traces to a requirement ID
- [ ] Pending decisions are flagged
- [ ] No frontend tasks are assigned to Lakshay
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P01-01 — Repository and documentation understanding](../01-TECHNICAL-PROJECT-MANAGEMENT/P01-01-repository-and-documentation-understanding.md)
- [P01-03 — Progress assessment, blockers, decision review and change-impact analysis](../01-TECHNICAL-PROJECT-MANAGEMENT/P01-03-progress-assessment-blockers-decision-review-and-change-impa.md)
- [P15-01 — Documentation review, PRD/TRD consistency and implementation-versus-documentation audit](../15-TECHNICAL-DOCUMENTATION-AND-ARCHITECTURE/P15-01-documentation-review-prd-trd-consistency-and-implementation.md)

## 10. Common Mistakes and Warnings
- Effort estimates are guesses until GPU benchmarks exist.
- Do not convert a pending decision into a scheduled fact.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
