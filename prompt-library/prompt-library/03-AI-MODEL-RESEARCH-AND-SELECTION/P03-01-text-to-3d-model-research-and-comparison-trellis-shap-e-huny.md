# P03-01 — Text-to-3D model research and comparison (TRELLIS, Shap-E, Hunyuan3D, TripoSR)

**Category:** AI Model Research and Selection · **Type:** research

## 1. Purpose
Research candidate models using official sources and compare real capabilities, inputs, outputs and maturity.

## 2. When to Use
Before choosing a model or when a new model is released.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Hardware profile (if known)
- Quality expectations (standard prompt set)

## 5. Prerequisites
- Internet access for official sources
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Generative AI Researcher with 3D generation expertise, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Create a sourced comparison of candidate text-to-3D approaches and identify any newer candidates worth evaluating.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/02-TRD.md (model table)
- docs/09-QA-AND-TEST-PLAN.md (standard prompts)

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Use only official repositories, papers, model cards and documentation; cite each with URL and access date.
2. For each candidate record: native input (text, image or both), output representation, texture capability, typical hardware needs, dependencies, release status, maintenance activity.
3. Treat Shap-E as text-conditioned, TRELLIS as text- and image-conditioned, Hunyuan3D as shape plus texture workflows, TripoSR as image-to-3D only; verify each claim against the sources and correct this brief if the sources differ.
4. Describe how a text-to-image front step would turn TripoSR into a text-to-3D chain, with the added cost.
5. Mark anything not verifiable as Unknown.
6. Do not install or download anything.

SCOPE BOUNDARY
- This is Lakshay's AI/backend/3D/database/integration work. Do not write React components, Three.js/React Three Fiber viewer code or other frontend implementation (Archita's work). You may specify, test and document the backend side of the API contract.

GIT SAFETY
- Work on the correct branch; never switch branches without asking.
- Never force-push, delete branches, rewrite shared history or overwrite other developers' changes.
- Never commit secrets; never push automatically; never merge without my explicit authorization.

AI MODEL SAFETY
- Verify model compatibility before installation using official repositories, model cards and documentation.
- Verify CUDA/PyTorch compatibility and available VRAM from observed output; check licenses.
- Avoid unnecessary checkpoint downloads; do not assume any model is already integrated.
- Report hardware limitations honestly; mark anything unverified as Unknown.

MODIFICATION POLICY
This is a read-and-report task unless the instructions explicitly say to create or edit a file. Do not modify application source code. Do not install dependencies, download checkpoints, run migrations, commit or push.

TESTING AND VERIFICATION REQUIREMENTS
- Run the relevant tests or commands where it is safe, and show the real output.
- If something cannot be run (no GPU, no credentials, no network), say it was NOT verified.
- Do not weaken tests or assertions to obtain a pass.

EXPECTED OUTPUTS
- Sourced comparison table
- Shortlist with reasons
- Unknowns list

ACCEPTANCE CRITERIA
- Every capability claim has a source
- Image-only models are not presented as text-native
- Nothing installed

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
- Sourced comparison table
- Shortlist with reasons
- Unknowns list

## 8. Acceptance Checklist
- [ ] Every capability claim has a source
- [ ] Image-only models are not presented as text-native
- [ ] Nothing installed
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P03-02 — License, hardware and installation feasibility analysis](../03-AI-MODEL-RESEARCH-AND-SELECTION/P03-02-license-hardware-and-installation-feasibility-analysis.md)
- [P03-03 — Inference benchmark harness design](../03-AI-MODEL-RESEARCH-AND-SELECTION/P03-03-inference-benchmark-harness-design.md)
- [P03-04 — Primary model selection and fallback strategy](../03-AI-MODEL-RESEARCH-AND-SELECTION/P03-04-primary-model-selection-and-fallback-strategy.md)

## 10. Common Mistakes and Warnings
- Blog posts and social media are not sufficient sources.
- Demo-page quality does not predict output on your GPU.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
