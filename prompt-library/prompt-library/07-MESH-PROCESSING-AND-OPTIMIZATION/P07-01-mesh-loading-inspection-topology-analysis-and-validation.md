# P07-01 — Mesh loading, inspection, topology analysis and validation

**Category:** Mesh Processing and Optimization · **Type:** impl

## 1. Purpose
Load generated meshes and report counts, topology and validity with Trimesh and Open3D.

## 2. When to Use
On every new model output and as the first mesh stage.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Sample raw meshes (OBJ/PLY/GLB)

## 5. Prerequisites
- A generated mesh exists
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: 3D Geometry Processing Engineer (Trimesh, Open3D, QEM, glTF), assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Implement an inspection and validation module that returns a structured report.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/02-TRD.md (TR-3D-02)
- meshops/validate.py
- sample outputs

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Load with Trimesh and Open3D; handle multi-geometry scenes and report how they were merged.
2. Report vertices, faces, bounding box, watertightness, edge manifoldness, degenerate and duplicate faces, NaN or infinite values, connected components, normals and UV presence.
3. Return a typed result with pass, warning and fail levels and thresholds from configuration.
4. Never mutate the input mesh.
5. Tests with synthetic fixtures (valid cube, degenerate face, NaN vertex, two components).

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
- Validation module
- Report schema
- Tests

ACCEPTANCE CRITERIA
- Fixtures trigger the expected findings
- Input is not mutated
- Thresholds are configurable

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
- Validation module
- Report schema
- Tests

## 8. Acceptance Checklist
- [ ] Fixtures trigger the expected findings
- [ ] Input is not mutated
- [ ] Thresholds are configurable
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P07-02 — Mesh cleanup, repair and normals](../07-MESH-PROCESSING-AND-OPTIMIZATION/P07-02-mesh-cleanup-repair-and-normals.md)
- [P12-02 — AI inference, mesh, texture and GLB validation tests](../12-TESTING-AND-QUALITY-ASSURANCE/P12-02-ai-inference-mesh-texture-and-glb-validation-tests.md)
- [P13-03 — Trimesh, Open3D, UV, texture and mesh-processing errors](../13-DEBUGGING-AND-ERROR-HANDLING/P13-03-trimesh-open3d-uv-texture-and-mesh-processing-errors.md)

## 10. Common Mistakes and Warnings
- AI meshes are often non-watertight; failing all of them is not useful.
- Scene graphs can hide several meshes.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
