# P04-01 — Selected model setup, checkpoints and first inference

**Category:** AI Model Setup and Integration · **Type:** impl

## 1. Purpose
Install the approved model in its own environment, validate checkpoints and run the first text-to-3D inference.

## 2. When to Use
After P03-04 approval (or for a benchmark candidate).

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Approved model name and version
- Hardware profile
- Disk space available

## 5. Prerequisites
- P02-03 environment plan
- Model licence reviewed (P03-02)
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Senior AI/ML Engineer experienced in deploying pretrained models, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Set up the model, download only the required checkpoints, verify integrity and produce one raw mesh from a standard prompt.

FILES TO INSPECT FIRST (if they exist; names may differ)
- Model official README and install docs
- requirements files
- docs/02-TRD.md

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Follow the official instructions; record every deviation and why.
2. Check disk space and expected download size before downloading; download only required weights to a git-ignored model cache directory.
3. Verify checkpoint integrity (hashes if published) and prefer safe formats over untrusted pickles.
4. Run inference for 'A wooden chair' with a fixed seed; save the raw mesh and logs; record time and peak VRAM.
5. Inspect the output mesh (vertex/face count, bounding box) and open it in a viewer if possible.
6. On failure, stop and capture the exact error; do not retry blindly.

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

TESTING AND VERIFICATION REQUIREMENTS
- Run the relevant tests or commands where it is safe, and show the real output.
- If something cannot be run (no GPU, no credentials, no network), say it was NOT verified.
- Do not weaken tests or assertions to obtain a pass.

EXPECTED OUTPUTS
- Working model environment
- Setup notes
- First raw mesh
- Run log

ACCEPTANCE CRITERIA
- Inference produced a mesh file
- Observed time and VRAM recorded
- Weights are not in Git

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
- Working model environment
- Setup notes
- First raw mesh
- Run log

## 8. Acceptance Checklist
- [ ] Inference produced a mesh file
- [ ] Observed time and VRAM recorded
- [ ] Weights are not in Git
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P04-02 — Reusable model adapter and model replacement](../04-AI-MODEL-SETUP-AND-INTEGRATION/P04-02-reusable-model-adapter-and-model-replacement.md)
- [P13-02 — CUDA, PyTorch, GPU memory and model inference errors](../13-DEBUGGING-AND-ERROR-HANDLING/P13-02-cuda-pytorch-gpu-memory-and-model-inference-errors.md)
- [P03-03 — Inference benchmark harness design](../03-AI-MODEL-RESEARCH-AND-SELECTION/P03-03-inference-benchmark-harness-design.md)

## 10. Common Mistakes and Warnings
- Setup docs from the repo may be outdated.
- Out-of-memory at first run usually means the model needs more VRAM or reduced settings.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
