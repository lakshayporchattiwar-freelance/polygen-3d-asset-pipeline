# Week 1 Write-Up — PolyGen: Generative Text-to-3D Asset Pipeline

**Developer:** Lakshay (Project Lead)
**Branch:** `lakshay`
**Date:** Week 1 (Nov 2026)

---

## What I Did This Week

- Set up the entire GitHub repository from scratch — private repo, three branches (`main`, `lakshay`, `archita`), collaborator invite for Archita with Write access, and a detailed README covering the full project spec
- Read through all 11 engineering documents (PRD, TRD, architecture, flow, use cases, DB schema, security, phases, QA, API contract) to build a complete picture before writing any code
- Researched four text-to-3D models (Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D, TripoSR) — compared native inputs, output formats, texture capability, hardware needs, licenses, and maintenance status
- Verified the GPU environment: NVIDIA RTX 2050, 4 GB VRAM, driver 581.29, CUDA 13.0
- Ran Shap-E's first inference on the GPU — generated a textured chair mesh (24,762 vertices, 49,524 faces) in ~21 seconds using ~2.26 GB VRAM
- Built a FastAPI backend skeleton with health endpoint, CORS, structured logging, request IDs, and a standard error envelope
- Implemented a model adapter pattern (interface + Shap-E adapter + stub + registry) so models can be swapped via config without touching API or pipeline code
- Built a stage-based text-to-3D pipeline (prompt validation → generation → mesh validation → cleanup → decimation → export) with progress callbacks and typed errors
- Implemented a mesh validation module (Trimesh + Open3D) that reports vertices, faces, watertightness, manifoldness, degenerate/duplicate faces, NaN/Inf, connected components, normals, UVs — with configurable thresholds
- Implemented a mesh cleanup module (remove degenerate/duplicate faces, merge vertices, drop tiny fragments, repair normals, optional hole filling) with before/after stats and large-removal warnings
- Wrote 43 tests across 4 test files — all passing, all runnable without a GPU

## Tools I Used

- **GitHub CLI** (`gh`) for repo creation, branch setup, collaborator invites
- **Git** for version control across `main`, `lakshay`, `archita` branches
- **PowerShell** as the primary shell
- **Python 3.11.9** with a venv on E: drive
- **PyTorch 2.14.1+cu126** with CUDA 12.6 bundled runtime
- **diffusers, transformers, accelerate** for Shap-E inference
- **trimesh 5.2.1, Open3D 0.20.0, scipy 1.17.1** for 3D mesh processing
- **FastAPI 0.165, Uvicorn, Pydantic 2.16, pytest 9.2** for the backend
- **nvidia-smi** for GPU/VRAM profiling

## Skills I Learned

- Setting up a clean Git/GitHub workflow with branch-per-developer and PR-based integration
- GPU profiling and VRAM budgeting — learned that 4 GB is tight and not every model fits
- Model adapter pattern for swappable AI backends behind a common interface
- Lazy imports to keep the backend importable without a GPU (critical for CI/tests)
- Mesh topology analysis (watertightness, manifoldness, degenerate faces, connected components)
- Writing framework-agnostic data types (`RawMesh`) so model-specific code doesn't leak
- Test-driven development with stub adapters that simulate GPU work without hardware
- Keeping all heavy artifacts on a secondary drive to protect the system drive

## Problems I Faced and How I Solved Them

- **WSL2 consumed 22 GB on C: drive** — the Ubuntu virtual disk ballooned. I tore it down and switched to a Windows-native approach using Python 3.11.9 directly, keeping everything on E: drive. C: went from 16 GB back to 37 GB free.
- **CUDA toolkit installer needed sudo and was 4.1 GB** — initially downloaded the full `.run` installer. Later realized PyTorch bundles its own CUDA runtime, so the separate toolkit wasn't needed for Shap-E. Eliminated 7 GB of overhead.
- **PyTorch download kept timing out** (2.6 GB wheel) — ran it in the background and redirected `TEMP`/`TMP` to E: drive so C: wasn't consumed during download.
- **Model download took 10 minutes** (3.28 GB, no symlinks on Windows) — cached on E: drive, subsequent loads take ~3 seconds instead of 10 minutes.
- **Shap-E's `MeshDecoderOutput` wasn't directly exportable** — it's an OrderedDict-like with `verts`/`faces` tensors and vertex color channels. I converted it to a trimesh `Trimesh` with vertex colors.
- **Open3D wasn't available for Python 3.11 at first** — turned out 0.20.0 installs fine; just needed to install from PyPI.
- **Write tool appended metadata to every file** — created a PowerShell cleanup that strips the last 2 lines from all contaminated files. Had to run it multiple times.
- **Git push was rejected** — remote `lakshay` branch had commits from another session. Pulled, merged (README changes), then pushed successfully.
- **Python version mismatch** — project standard is 3.10 but Windows had 3.11.9. Verified all packages support 3.11, so no downgrade needed.

## Innovations

- **Adapter pattern with lazy imports** — model libraries (torch, diffusers) load only when `load()` is called, so the backend and all 43 tests run without a GPU
- **Stub adapter for GPU-free testing** — proves the entire pipeline (stage order, progress, error propagation) works on any machine
- **Framework-agnostic `RawMesh`** — no model-specific types leak outside the adapter; swapping models is a config change
- **Typed error hierarchy** — `ModelError`, `ModelLoadError`, `ModelInferenceError`, `ModelOutOfMemoryError` map cleanly to API error codes
- **Before/after cleanup stats** — every mesh operation reports what it changed, with warnings for large removals
- **Stage-based pipeline with progress callbacks** — each stage reports progress (0-100%) for real-time status updates

## Features Implemented

- FastAPI app with CORS, request IDs, structured logging, standard error envelope
- `GET /` and `GET /health` endpoints (public, per API contract)
- Model adapter interface + Shap-E concrete adapter + stub + registry
- Prompt validation (10-500 chars, control char removal, whitespace normalization)
- Text-to-3D pipeline orchestrator with 6 stages and progress tracking
- Mesh validation (watertight, manifold, degenerate, duplicate, NaN/Inf, components, normals, UV)
- Mesh cleanup (degenerate removal, duplicate removal, vertex merging, fragment removal, normal repair, hole filling)
- 43 tests across 4 test files — all passing, all GPU-free

## Blockers (Resolved)

- GPU unknown → resolved: RTX 2050, 4 GB VRAM (fits Shap-E at 2.26 GB)
- WSL2 storage → resolved: switched to Windows-native
- Open3D compatibility → resolved: 0.20.0 installs on Python 3.11
- Git push conflict → resolved: pull + merge + push

## What's Next

- QEM decimation to tier budgets (draft 5k, standard 10k, high 30k triangles)
- GLB export (replace placeholder with real binary glTF)
- API endpoints (POST/GET generations with Pydantic schemas)
- Job persistence (Supabase integration)
- UV unwrapping and PBR texture synthesis

## Storage Footprint (Final)

- C: drive: 0 GB used by project (all artifacts on E:)
- E: drive: ~4.5 GB (venv ~6 GB, HF cache ~3.5 GB, work dir <1 GB, pip-tmp cleaned up)
- GitHub: all code and docs pushed to `lakshay` branch
"filePath">
E:\Infotact project\polygen-3d-asset-pipeline\WEEK1-WRITEUP.md