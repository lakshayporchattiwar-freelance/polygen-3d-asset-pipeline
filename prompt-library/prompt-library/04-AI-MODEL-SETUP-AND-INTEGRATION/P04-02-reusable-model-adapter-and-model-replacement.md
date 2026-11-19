# P04-02 — Reusable model adapter and model replacement

**Category:** AI Model Setup and Integration · **Type:** impl

## 1. Purpose
Implement a common adapter interface so models can be replaced without changing the API, pipeline or frontend.

## 2. When to Use
After the first inference works, or when adding a fallback model.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Working inference script
- Existing adapter code (if any)

## 5. Prerequisites
- P04-01 completed
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Senior AI/ML Engineer experienced in deploying pretrained models, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Implement the adapter protocol (load, generate, unload, produces_texture) and one concrete adapter, with a registry selecting by configuration.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/03-APPLICATION-ARCHITECTURE.md (adapter section)
- backend adapters/ package
- existing inference scripts

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Check whether an adapter or registry already exists and extend it.
2. Define a typed interface and a RawMesh result type; isolate model-specific imports inside the concrete adapter.
3. Map model exceptions to project error types; guarantee cleanup in finally blocks.
4. Select the adapter by MODEL_NAME configuration; fail fast with a clear message for unknown names.
5. Write unit tests with a stub adapter proving the pipeline works without a GPU.
6. Demonstrate replacement by adding a stub second adapter without touching API or pipeline code.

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
- Adapter interface
- Concrete adapter
- Registry
- Stub adapter and tests

ACCEPTANCE CRITERIA
- Pipeline imports only the interface
- Switching model needs configuration only
- Tests pass without a GPU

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
- Adapter interface
- Concrete adapter
- Registry
- Stub adapter and tests

## 8. Acceptance Checklist
- [ ] Pipeline imports only the interface
- [ ] Switching model needs configuration only
- [ ] Tests pass without a GPU
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P04-03 — Model loading/unloading, GPU memory management and FastAPI inference integration](../04-AI-MODEL-SETUP-AND-INTEGRATION/P04-03-model-loading-unloading-gpu-memory-management-and-fastapi-in.md)
- [P08-01 — Backend architecture implementation and FastAPI project setup](../08-PYTHON-AND-FASTAPI-BACKEND/P08-01-backend-architecture-implementation-and-fastapi-project-setu.md)
- [P12-01 — Backend, API and database tests](../12-TESTING-AND-QUALITY-ASSURANCE/P12-01-backend-api-and-database-tests.md)

## 10. Common Mistakes and Warnings
- Importing heavy model libraries at module import time breaks the backend without GPU.
- Do not let model-specific types leak outside the adapter.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
