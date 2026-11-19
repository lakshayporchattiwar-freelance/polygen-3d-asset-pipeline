# P01-01 — Repository and documentation understanding

**Category:** Technical Project Management · **Type:** research

## 1. Purpose
Build an accurate, evidence-based picture of what exists in the PolyGen repository versus what is only planned.

## 2. When to Use
At the start of a work session, after pulling changes, or before any planning or architecture decision.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Repository root access
- Current branch name
- Optional: specific area of concern

## 5. Prerequisites
- Repository cloned
- docs/ folder present (names may differ)
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Senior Technical Project Lead and Software Architect, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Produce a repository understanding report that separates implemented, partially implemented, documented-only and unknown items.

FILES TO INSPECT FIRST (if they exist; names may differ)
- README.md
- docs/*.md (PRD, TRD, architecture, flow, DB schema, security, timeline, QA, API contract)
- backend/ or equivalent source tree
- requirements*.txt / pyproject.toml / .env.example
- supabase/migrations/ if present

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Map the directory tree and identify the purpose of each top-level folder.
2. Read every engineering document and list its stated decisions, tagging each Confirmed, Proposed or Pending as the document does.
3. Compare documentation against actual code: list features documented but absent, and code present but undocumented.
4. List technologies actually declared in dependency files versus the documented stack.
5. Identify contradictions between documents and unresolved decisions.
6. Do not modify any file.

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
- Repository understanding report
- Implemented vs documented-only table
- List of unknowns and contradictions

ACCEPTANCE CRITERIA
- Every claim cites a file path
- Unknowns are listed, not guessed
- No file was modified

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
- Repository understanding report
- Implemented vs documented-only table
- List of unknowns and contradictions

## 8. Acceptance Checklist
- [ ] Every claim cites a file path
- [ ] Unknowns are listed, not guessed
- [ ] No file was modified
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P01-02 — Requirements to engineering tasks, roadmap and sprint plan](../01-TECHNICAL-PROJECT-MANAGEMENT/P01-02-requirements-to-engineering-tasks-roadmap-and-sprint-plan.md)
- [P15-01 — Documentation review, PRD/TRD consistency and implementation-versus-documentation audit](../15-TECHNICAL-DOCUMENTATION-AND-ARCHITECTURE/P15-01-documentation-review-prd-trd-consistency-and-implementation.md)
- [P14-01 — Repository inspection, git status, branch review and repository health](../14-GITHUB-AND-VERSION-CONTROL/P14-01-repository-inspection-git-status-branch-review-and-repositor.md)

## 10. Common Mistakes and Warnings
- Do not assume documents are complete or current.
- Documentation written before implementation can describe features that do not exist.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
