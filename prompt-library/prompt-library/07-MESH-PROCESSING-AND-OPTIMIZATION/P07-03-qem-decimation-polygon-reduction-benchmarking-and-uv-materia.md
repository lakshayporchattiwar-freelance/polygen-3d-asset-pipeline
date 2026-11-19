# P07-03 — QEM decimation, polygon-reduction benchmarking and UV/material preservation

**Category:** Mesh Processing and Optimization · **Type:** impl

## 1. Purpose
Reduce polygon count with QEM decimation to tier budgets, benchmark the options and handle UV/material preservation correctly.

## 2. When to Use
When meshes exceed the polygon budget.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Meshes of various sizes
- Tier budgets (draft, standard, high)

## 5. Prerequisites
- P07-02 completed
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: 3D Geometry Processing Engineer (Trimesh, Open3D, QEM, glTF), assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Implement decimation and a benchmark comparing Open3D, Trimesh (fast-simplification) and Blender options, with an explicit strategy for UVs.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/02-TRD.md (TR-MO-01..04)
- meshops/decimate.py
- sample meshes

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Implement geometry decimation to a target triangle count with a tolerance and a floor to avoid over-collapse.
2. Benchmark options on 500k-triangle inputs: time, memory, geometric error (e.g., Hausdorff or sampled distance), silhouette change.
3. State that Open3D and Trimesh QEM operate on geometry and do not reliably preserve UVs; implement the chosen strategy: decimate before UV unwrapping (Variant B), or re-bake/transfer textures after decimation (Variant A), or use Blender Decimate with UV preservation.
4. Verify post-conditions: triangle count within budget, no NaN, valid faces, UVs/texture still present where required.
5. Record raw and final counts for the metrics table.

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
- Decimation module
- Benchmark table
- Preservation strategy note
- Tests

ACCEPTANCE CRITERIA
- Triangle count within tier budget
- Geometric error reported
- UV/texture preserved or intentionally regenerated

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
- Decimation module
- Benchmark table
- Preservation strategy note
- Tests

## 8. Acceptance Checklist
- [ ] Triangle count within tier budget
- [ ] Geometric error reported
- [ ] UV/texture preserved or intentionally regenerated
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P06-02 — UV mapping tool selection, implementation and validation](../06-TEXTURE-UV-AND-PBR/P06-02-uv-mapping-tool-selection-implementation-and-validation.md)
- [P07-04 — Optimized GLB/GLTF export and before/after quality comparison](../07-MESH-PROCESSING-AND-OPTIMIZATION/P07-04-optimized-glb-gltf-export-and-before-after-quality-compariso.md)
- [P16-01 — Local GPU, workload, mesh and GLB size optimization](../16-PERFORMANCE-AND-DEPLOYMENT/P16-01-local-gpu-workload-mesh-and-glb-size-optimization.md)

## 10. Common Mistakes and Warnings
- Silhouette-critical thin parts (blades, handles) can disappear at low budgets.
- Never decimate after texturing without a bake or transfer plan.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
