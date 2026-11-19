# P14-03 — PR and change review, merge-conflict analysis, branch synchronization and integration review

**Category:** GitHub and Version Control · **Type:** git

## 1. Purpose
Review changes, analyze conflicts, plan safe synchronization, and review integration changes arriving from another branch without editing her work.

## 2. When to Use
Before merging main into lakshay, before a PR, or when reviewing archita-branch changes that touch the API contract.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Branch names
- git diff main...branch
- Conflict markers or files

## 5. Prerequisites
- Clean working tree or committed work
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Senior Engineer responsible for safe Git and GitHub workflows, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Provide a review and a safe, non-destructive plan; never merge, rebase, push or overwrite on my behalf.

FILES TO INSPECT FIRST (if they exist; names may differ)
- git diff
- git log
- docs/10-API-CONTRACT.md
- changed files

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Review the diff for correctness, security, contract compatibility, secrets, large files and documentation impact.
2. For conflicts: explain each conflict, both sides' intent and a proposed resolution; do not resolve automatically unless I approve a specific file.
3. For synchronization: propose a sequence (fetch, inspect, merge or rebase decision) with the risk of each; no force-push, no branch deletion, no history rewriting.
4. For archita-branch changes: review only API-facing and integration impact (endpoints used, headers, response fields, URL handling); list questions for her; do not modify her files.
5. Classify findings Blocker, Major, Minor.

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
- Review report
- Conflict analysis
- Safe sync plan

ACCEPTANCE CRITERIA
- No destructive command proposed
- Her files untouched
- Findings cite files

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
- Review report
- Conflict analysis
- Safe sync plan

## 8. Acceptance Checklist
- [ ] No destructive command proposed
- [ ] Her files untouched
- [ ] Findings cite files
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P14-01 — Repository inspection, git status, branch review and repository health](../14-GITHUB-AND-VERSION-CONTROL/P14-01-repository-inspection-git-status-branch-review-and-repositor.md)
- [P10-01 — API architecture review and contract design](../10-API-DESIGN-AND-INTEGRATION/P10-01-api-architecture-review-and-contract-design.md)
- [P08-04 — Backend unit tests, code review and refactoring](../08-PYTHON-AND-FASTAPI-BACKEND/P08-04-backend-unit-tests-code-review-and-refactoring.md)

## 10. Common Mistakes and Warnings
- Rebasing shared branches rewrites history; avoid it unless agreed.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
