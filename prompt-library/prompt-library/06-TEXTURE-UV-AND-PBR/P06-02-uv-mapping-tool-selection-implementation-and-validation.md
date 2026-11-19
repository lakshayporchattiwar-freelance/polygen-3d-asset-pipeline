# P06-02 — UV mapping tool selection, implementation and validation

**Category:** Texture, UV and PBR · **Type:** impl

## 1. Purpose
Select a UV unwrapping tool and implement and validate UV generation, since Trimesh and Open3D do not provide production UV unwrapping.

## 2. When to Use
When a geometry-only mesh needs UVs, or when UV problems appear.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Sample meshes (raw and decimated)
- Whether Blender is installed

## 5. Prerequisites
- Mesh stage working (P07-01)
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: 3D Graphics Engineer experienced in texturing, UV mapping and glTF PBR materials, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Compare xatlas and headless Blender for UV unwrapping, implement the chosen tool, and add UV validation.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/02-TRD.md (UV section)
- uv.py or equivalent
- mesh samples

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Check what exists before adding a tool; list install cost for each option.
2. Evaluate on sample meshes: chart count, stretch, seams, packing efficiency, runtime, failure modes, handling of non-manifold input.
3. Implement the chosen tool behind uv.py; if Blender, run it as a headless subprocess with argument lists (no shell), a timeout and cleanup.
4. Validate: UVs exist for every vertex/face, values within [0,1], no NaN, overlap and stretch metrics reported.
5. Document that decimation should precede unwrapping for geometry-only models.
6. Tests: fixtures for valid and invalid UVs.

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
- Tool comparison
- UV module
- UV validator
- Tests

ACCEPTANCE CRITERIA
- UVs in range and finite
- Tool choice justified with measurements
- Subprocess has timeout and no shell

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
- Tool comparison
- UV module
- UV validator
- Tests

## 8. Acceptance Checklist
- [ ] UVs in range and finite
- [ ] Tool choice justified with measurements
- [ ] Subprocess has timeout and no shell
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P06-03 — PBR material generation, texture application and export preservation](../06-TEXTURE-UV-AND-PBR/P06-03-pbr-material-generation-texture-application-and-export-prese.md)
- [P07-03 — QEM decimation, polygon-reduction benchmarking and UV/material preservation](../07-MESH-PROCESSING-AND-OPTIMIZATION/P07-03-qem-decimation-polygon-reduction-benchmarking-and-uv-materia.md)
- [P13-03 — Trimesh, Open3D, UV, texture and mesh-processing errors](../13-DEBUGGING-AND-ERROR-HANDLING/P13-03-trimesh-open3d-uv-texture-and-mesh-processing-errors.md)

## 10. Common Mistakes and Warnings
- Merging vertices after unwrapping can break UV seams.
- Unwrapping dense AI meshes is slow; decimate first.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
