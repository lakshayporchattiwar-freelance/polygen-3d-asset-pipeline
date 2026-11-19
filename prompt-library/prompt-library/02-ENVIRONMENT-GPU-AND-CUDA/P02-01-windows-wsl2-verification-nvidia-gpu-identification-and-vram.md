# P02-01 — Windows/WSL2 verification, NVIDIA GPU identification and VRAM analysis

**Category:** Environment, GPU and CUDA · **Type:** env

## 1. Purpose
Identify the actual GPU, driver, WSL2 state and usable VRAM without assuming anything.

## 2. When to Use
Day 1 of development, after driver changes, or when a model fails to load.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Output of nvidia-smi on Windows and inside WSL2
- wsl --status and wsl -l -v output
- Windows version

## 5. Prerequisites
- Windows 11
- WSL2 Ubuntu installed or planned
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Senior ML Infrastructure Engineer specializing in CUDA, PyTorch and WSL2, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Establish verified facts about GPU model, total and free VRAM, driver version, WSL2 GPU passthrough and the memory consumed by Windows, and record them as a hardware profile.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/02-TRD.md (hardware section)
- docs/09-QA-AND-TEST-PLAN.md (benchmark log)

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Give read-only commands for Windows (nvidia-smi, wsl --status) and WSL2 (nvidia-smi, lspci if available, free -h, df -h) and interpret their output.
2. Confirm the NVIDIA driver is installed on Windows only and that no Linux display driver is installed inside WSL2.
3. Report total VRAM, VRAM already used by the desktop, and realistic free VRAM; note shared/dedicated differences if relevant.
4. Check WSL2 memory and swap limits (.wslconfig) and disk location of the Ubuntu filesystem.
5. Write a hardware profile that clearly labels each value as Observed or Unknown.
6. Do not install anything and do not change system configuration; propose changes instead.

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
- Hardware profile (Observed/Unknown)
- List of recommended configuration changes

ACCEPTANCE CRITERIA
- GPU model and VRAM come from command output
- Unknown values are labeled
- No system change was made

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
- Hardware profile (Observed/Unknown)
- List of recommended configuration changes

## 8. Acceptance Checklist
- [ ] GPU model and VRAM come from command output
- [ ] Unknown values are labeled
- [ ] No system change was made
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P02-02 — CUDA, driver and PyTorch compatibility verification](../02-ENVIRONMENT-GPU-AND-CUDA/P02-02-cuda-driver-and-pytorch-compatibility-verification.md)
- [P03-02 — License, hardware and installation feasibility analysis](../03-AI-MODEL-RESEARCH-AND-SELECTION/P03-02-license-hardware-and-installation-feasibility-analysis.md)
- [P13-02 — CUDA, PyTorch, GPU memory and model inference errors](../13-DEBUGGING-AND-ERROR-HANDLING/P13-02-cuda-pytorch-gpu-memory-and-model-inference-errors.md)

## 10. Common Mistakes and Warnings
- Never state a VRAM number that was not observed.
- WSL2 sees the GPU through the Windows driver; installing a Linux driver in WSL2 can break it.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
