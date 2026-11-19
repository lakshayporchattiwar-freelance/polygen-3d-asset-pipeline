# P13-01 — General repository and Python debugging, performance bottleneck analysis

**Category:** Debugging and Error Handling · **Type:** debug

## 1. Purpose
Find root causes of Python and general repository errors and performance bottlenecks before changing code.

## 2. When to Use
When something fails or runs slowly and the cause is unclear.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Exact error and traceback
- Steps to reproduce
- Recent changes (git diff or log)

## 5. Prerequisites
- Reproducible failure
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Senior Debugging Engineer who proves root causes before changing code, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Identify and prove the root cause, then apply the smallest fix and verify it.

FILES TO INSPECT FIRST (if they exist; names may differ)
- Files in the traceback
- Recent commits
- requirements files

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Reproduce first; if you cannot, say so and ask for details.
2. Read the full traceback; form hypotheses ranked by likelihood; test each with a read-only check or a minimal experiment.
3. Do not edit code until a root cause is supported by evidence.
4. For slowness: profile (cProfile, timers, py-spy if available) and report where time goes before optimizing.
5. Apply the smallest fix; add a regression test; rerun the original failing steps.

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
- Root-cause analysis
- Fix
- Regression test
- Before/after evidence

ACCEPTANCE CRITERIA
- Cause is demonstrated, not guessed
- Original failure no longer reproduces
- Fix is minimal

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
- Root-cause analysis
- Fix
- Regression test
- Before/after evidence

## 8. Acceptance Checklist
- [ ] Cause is demonstrated, not guessed
- [ ] Original failure no longer reproduces
- [ ] Fix is minimal
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P13-02 — CUDA, PyTorch, GPU memory and model inference errors](../13-DEBUGGING-AND-ERROR-HANDLING/P13-02-cuda-pytorch-gpu-memory-and-model-inference-errors.md)
- [P13-04 — FastAPI, Supabase, SQL, migration and API integration errors](../13-DEBUGGING-AND-ERROR-HANDLING/P13-04-fastapi-supabase-sql-migration-and-api-integration-errors.md)
- [P14-01 — Repository inspection, git status, branch review and repository health](../14-GITHUB-AND-VERSION-CONTROL/P14-01-repository-inspection-git-status-branch-review-and-repositor.md)

## 10. Common Mistakes and Warnings
- Fixing symptoms hides the real problem.
- Do not optimize without measurements.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
