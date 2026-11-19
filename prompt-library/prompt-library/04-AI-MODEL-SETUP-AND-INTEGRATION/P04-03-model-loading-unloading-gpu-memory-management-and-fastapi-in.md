# P04-03 — Model loading/unloading, GPU memory management and FastAPI inference integration

**Category:** AI Model Setup and Integration · **Type:** impl

## 1. Purpose
Control the model lifecycle and VRAM, and call inference from the FastAPI job worker safely.

## 2. When to Use
When wiring inference into the backend or when VRAM leaks appear.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Adapter code
- VRAM observations
- Job worker code

## 5. Prerequisites
- P04-02 completed
- P08-03 or equivalent job worker design
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Senior AI/ML Engineer experienced in deploying pretrained models, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Implement load-on-demand or resident-model policy, deterministic VRAM cleanup, and non-blocking invocation from the API process.

FILES TO INSPECT FIRST (if they exist; names may differ)
- adapters/
- pipeline/ and worker code
- docs/03-APPLICATION-ARCHITECTURE.md (async jobs, GPU)

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Choose load policy from measured VRAM and load time; make it configurable.
2. Run blocking GPU work in an executor or separate process so the event loop stays responsive; allow only one GPU job at a time.
3. After every job call gc.collect() and torch.cuda.empty_cache() in a finally block; log VRAM before and after.
4. Convert CUDA out-of-memory into a typed error that marks the job failed and keeps the server alive.
5. Add a per-job timeout.
6. Test with 10 sequential jobs using the real adapter if a GPU is available; otherwise test lifecycle with the stub and state the real-GPU test is unverified.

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
- Lifecycle manager
- Worker integration
- VRAM log evidence
- Tests

ACCEPTANCE CRITERIA
- VRAM returns to baseline across repeated jobs
- OOM marks job failed without crashing
- No request blocks on inference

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
- Lifecycle manager
- Worker integration
- VRAM log evidence
- Tests

## 8. Acceptance Checklist
- [ ] VRAM returns to baseline across repeated jobs
- [ ] OOM marks job failed without crashing
- [ ] No request blocks on inference
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P05-02 — Generation jobs, state management, intermediate files and failure recovery](../05-TEXT-TO-3D-GENERATION/P05-02-generation-jobs-state-management-intermediate-files-and-fail.md)
- [P13-02 — CUDA, PyTorch, GPU memory and model inference errors](../13-DEBUGGING-AND-ERROR-HANDLING/P13-02-cuda-pytorch-gpu-memory-and-model-inference-errors.md)
- [P16-01 — Local GPU, workload, mesh and GLB size optimization](../16-PERFORMANCE-AND-DEPLOYMENT/P16-01-local-gpu-workload-mesh-and-glb-size-optimization.md)

## 10. Common Mistakes and Warnings
- empty_cache does not free memory still referenced by Python objects.
- Concurrent GPU jobs on a small GPU will OOM.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
