# P02-03 — Python environment, AI dependency installation and conflict resolution

**Category:** Environment, GPU and CUDA · **Type:** env

## 1. Purpose
Create reproducible Python environments and resolve dependency conflicts between model stacks and the backend.

## 2. When to Use
When setting up a model, adding a library, or when pip reports conflicts.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Python version
- Existing requirements files
- Full pip error output when resolving a conflict

## 5. Prerequisites
- P02-02 completed
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Senior ML Infrastructure Engineer specializing in CUDA, PyTorch and WSL2, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Design and document isolated, reproducible environments and a conflict-resolution plan; install only what is approved.

FILES TO INSPECT FIRST (if they exist; names may differ)
- requirements*.txt / pyproject.toml
- Model repo requirements
- .gitignore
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
1. Inspect existing environment definitions; do not duplicate them.
2. Propose one environment per incompatible model stack plus a lean backend environment; justify each split.
3. Pin versions; separate runtime from dev dependencies; keep model weights and virtual environments out of Git.
4. For conflicts: build the dependency graph, identify the conflicting constraints, list resolution options (pin, upgrade, isolate) and recommend one.
5. Provide exact commands, then wait for approval before running installs; after approval, run them and capture output.
6. Verify with an import test and torch.cuda check; run pip check.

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

AI MODEL SAFETY
- Verify model compatibility before installation using official repositories, model cards and documentation.
- Verify CUDA/PyTorch compatibility and available VRAM from observed output; check licenses.
- Avoid unnecessary checkpoint downloads; do not assume any model is already integrated.
- Report hardware limitations honestly; mark anything unverified as Unknown.

ENVIRONMENT POLICY
Prefer read-only inspection. Propose installs or configuration changes with exact commands and wait for my approval before running anything that changes the system.

TESTING AND VERIFICATION REQUIREMENTS
- Run the relevant tests or commands where it is safe, and show the real output.
- If something cannot be run (no GPU, no credentials, no network), say it was NOT verified.
- Do not weaken tests or assertions to obtain a pass.

EXPECTED OUTPUTS
- Environment plan
- Updated requirement files (if approved)
- Verification output

ACCEPTANCE CRITERIA
- pip check is clean
- torch.cuda.is_available() result reported
- No secrets or weights added to Git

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
- Environment plan
- Updated requirement files (if approved)
- Verification output

## 8. Acceptance Checklist
- [ ] pip check is clean
- [ ] torch.cuda.is_available() result reported
- [ ] No secrets or weights added to Git
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P02-02 — CUDA, driver and PyTorch compatibility verification](../02-ENVIRONMENT-GPU-AND-CUDA/P02-02-cuda-driver-and-pytorch-compatibility-verification.md)
- [P04-01 — Selected model setup, checkpoints and first inference](../04-AI-MODEL-SETUP-AND-INTEGRATION/P04-01-selected-model-setup-checkpoints-and-first-inference.md)
- [P13-01 — General repository and Python debugging, performance bottleneck analysis](../13-DEBUGGING-AND-ERROR-HANDLING/P13-01-general-repository-and-python-debugging-performance-bottlene.md)

## 10. Common Mistakes and Warnings
- Do not upgrade packages globally.
- Mixing model stacks in one environment is the main cause of conflicts.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
