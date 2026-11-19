# P17-02 — Mentor and technical interview question preparation

**Category:** Technical Demo and Presentation · **Type:** demo

## 1. Purpose
Prepare for tough mentor questions and technical interviews about PolyGen with honest, evidence-based answers.

## 2. When to Use
Before reviews and interviews.

## 3. Responsible Developer
Lakshay.

## 4. Required Inputs
- Project state
- Role of the audience

## 5. Prerequisites
- P17-01 completed
- `prompt-library/00-LAKSHAY-MASTER-CONTEXT.md` attached or pasted alongside this prompt.

## 6. Complete Copy-Ready Prompt

```text
ROLE
You are acting as: Technical Communicator and engineering mentor, assisting Lakshay on the PolyGen project.

POLYGEN CONTEXT
PolyGen (Generative Text-to-3D Asset Pipeline, Infotact Solutions) converts a natural-language prompt into a textured, optimized, downloadable GLB 3D asset with a browser preview. Real 3D geometry is required, not a 2D image. I am Lakshay: Project Lead, AI Engineer, Python Backend Developer and 3D Processing Engineer (branch `lakshay`). Archita owns the React/Three.js frontend and viewer (branch `archita`); I never do that work, but I own the backend side of the API contract and integration. Stack: Python (3.10 initial), FastAPI, Uvicorn, Pydantic, python-dotenv; Supabase PostgreSQL (selected); Supabase Auth and Storage only if configured and approved; Trimesh, Open3D, Blender or other UV tools, QEM decimation, GLB/GLTF export. Candidate models (not confirmed integrations): Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR (image-to-3D only). Environment: Windows 11, local NVIDIA GPU, WSL2 Ubuntu (proposed), VS Code, Git, GitHub. The GPU model and VRAM are UNKNOWN until observed; never assume a model fits. Job states: queued, processing, optimizing, completed, failed. Tables: profiles, generation_jobs, generated_assets, asset_files, generation_metrics. Authoritative sources, in order: actual code and configuration, then engineering documents in docs/, then prompt-library/00-LAKSHAY-MASTER-CONTEXT.md. If information is missing, report it as Unknown.

OBJECTIVE
Produce questions with model answers grounded in the project, including weaknesses and trade-offs.

FILES TO INSPECT FIRST (if they exist; names may differ)
- docs/*.md
- code
- benchmark results

MANDATORY REPOSITORY INSPECTION
1. Inspect the current repository structure.
2. Check the current Git branch (expected: lakshay) and run git status.
3. Read the relevant documentation listed above.
4. Read the existing source files that relate to this task.
5. Identify existing implementations; do not duplicate them.
6. Understand dependencies and configuration before editing anything.
7. If the repository differs from the documents, trust the repository and report the difference.

TASK INSTRUCTIONS
1. Generate questions across AI models, GPU limits, texture/UV/PBR, mesh optimization, FastAPI, async jobs, Supabase RLS, security, testing and trade-offs.
2. Provide concise answers using real project evidence; mark honestly where the answer is 'not decided' or 'not measured'.
3. Include hard questions: why not Firebase, why not Redis, TripoSR is not text-to-3D, what if VRAM is too small, how are secrets protected.
4. Add follow-up questions an expert might ask.
5. Do not invent achievements.

SCOPE BOUNDARY
- This is Lakshay's AI/backend/3D/database/integration work. Do not write React components, Three.js/React Three Fiber viewer code or other frontend implementation (Archita's work). You may specify, test and document the backend side of the API contract.

GIT SAFETY
- Work on the correct branch; never switch branches without asking.
- Never force-push, delete branches, rewrite shared history or overwrite other developers' changes.
- Never commit secrets; never push automatically; never merge without my explicit authorization.

MODIFICATION POLICY
This is a read-and-report task unless the instructions explicitly say to create or edit a file. Do not modify application source code. Do not install dependencies, download checkpoints, run migrations, commit or push.

TESTING AND VERIFICATION REQUIREMENTS
- Run the relevant tests or commands where it is safe, and show the real output.
- If something cannot be run (no GPU, no credentials, no network), say it was NOT verified.
- Do not weaken tests or assertions to obtain a pass.

EXPECTED OUTPUTS
- Question bank with answers

ACCEPTANCE CRITERIA
- Answers match actual implementation
- Weaknesses are acknowledged
- No invented results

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
- Question bank with answers

## 8. Acceptance Checklist
- [ ] Answers match actual implementation
- [ ] Weaknesses are acknowledged
- [ ] No invented results
- [ ] The completion report contains actual outputs, not assumptions.

## 9. Related Prompts
- [P17-01 — Technical demonstration preparation and architecture, pipeline and design explanations](../17-TECHNICAL-DEMO-AND-PRESENTATION/P17-01-technical-demonstration-preparation-and-architecture-pipelin.md)
- [P17-03 — Development progress report and final technical handover](../17-TECHNICAL-DEMO-AND-PRESENTATION/P17-03-development-progress-report-and-final-technical-handover.md)
- [P15-01 — Documentation review, PRD/TRD consistency and implementation-versus-documentation audit](../15-TECHNICAL-DOCUMENTATION-AND-ARCHITECTURE/P15-01-documentation-review-prd-trd-consistency-and-implementation.md)

## 10. Common Mistakes and Warnings
- Overclaiming is the fastest way to lose credibility.
- Do not paste secrets (keys, tokens, `.env` values) into any prompt.
