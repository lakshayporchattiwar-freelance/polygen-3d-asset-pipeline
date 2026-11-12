# PolyGen - Generative Text-to-3D Asset Pipeline

> **Transforming Natural Language into Production-Ready 3D Assets.**

---

## Project Information

| Field | Details |
|-------|---------|
| **Organization** | Infotact Solutions |
| **Project** | Advanced Generative AI Engineering — Project 3 |
| **Domain** | Spatial Computing, Gaming & Generative 3D AI |
| **Project Status** | Development Initiation |

---

## Project Overview

**PolyGen** is an AI-powered platform designed to convert natural-language descriptions into usable 3D assets. Users describe an object using text and receive an optimized, textured, downloadable 3D model ready for use in games, simulations, AR/VR applications, and other 3D workflows.

---

## Problem Statement

Traditional 3D asset creation involves multiple complex, time-consuming steps that require specialized expertise:

- **Manual 3D modeling** — Sculpting geometry by hand using DCC tools
- **Geometry and mesh creation** — Building clean topology from scratch
- **UV unwrapping** — Flattening 3D surfaces for texture mapping
- **Texture creation** — Painting or generating albedo, normal, roughness, and metalness maps
- **PBR material configuration** — Setting up physically-based rendering parameters
- **Polygon optimization** — Reducing triangle count while preserving visual fidelity
- **3D model export** — Packaging into standardized formats (GLB/GLTF)

These tasks consume significant time and require deep domain knowledge, creating a bottleneck for rapid prototyping and content generation.

---

## Proposed Solution

PolyGen implements an end-to-end **text-to-3D pipeline**:

1. **Text Prompt Input** — Natural language description from the user
2. **Prompt Processing** — Parsing, enrichment, and conditioning
3. **Generative 3D Geometry** — AI model produces raw mesh geometry
4. **Texture Synthesis** — Generating PBR texture maps
5. **Mesh Processing** — Cleaning, validation, and repair
6. **Geometry Optimization** — Decimation and LOD generation
7. **PBR Material Configuration** — Assigning physically-based materials
8. **GLB/GLTF Export** — Standardized binary/JSON 3D format output
9. **Interactive 3D Preview** — Real-time browser-based visualization
10. **Asset Download** — One-click download of production-ready assets

---

## Core Modules

### 1. 3D Generative Engine
- Converts text prompts into 3D geometry
- Evaluates pretrained 3D generative models
- Produces raw mesh assets

### 2. Texture Synthesis Engine
- Texture generation and application
- UV mapping workflow
- PBR materials (albedo, normal, roughness, metalness, AO)

### 3. Mesh Optimization Engine
- Mesh validation and watertightness checks
- Geometry cleanup (non-manifold edges, duplicate vertices, degenerate faces)
- Polygon decimation with quality preservation
- Asset optimization for target platforms

### 4. Interactive 3D Viewer
- Browser-based 3D visualization using Three.js / React Three Fiber
- Orbit controls: rotation, zoom, pan
- Lighting and material inspection (IBL, tone mapping)
- GLB/GLTF download integration

---

## Technology Stack

### Frontend
- **React** — Component-based UI framework
- **Three.js** — WebGL 3D graphics library
- **React Three Fiber** — React renderer for Three.js

### Backend
- **Python** — Primary backend language
- **FastAPI** — High-performance async API framework

### Generative AI Candidates
> **Note:** Model selection is **pending hardware compatibility testing**. Not all models listed are integrated.

- **Microsoft TRELLIS** — Scalable 3D generation with structured latent representation
- **OpenAI Shap-E** — Conditional 3D implicit function generation
- **Tencent Hunyuan3D** — High-fidelity text-to-3D with multi-view consistency
- **TripoSR** — Fast image-to-3D reconstruction (for image-conditioned workflows)

### 3D Processing
- **Trimesh** — Mesh loading, processing, and analysis
- **Open3D** — Point cloud and mesh processing
- **Blender / UV processing tools** — Automated UV unwrapping and baking

### Output Formats
- **GLB** — Binary GLTF (preferred for distribution)
- **GLTF** — JSON-based GLTF (for inspection/editing)

---

## Observed Environment (P02-01)

| Item | Value |
|---|---|
| GPU | NVIDIA GeForce RTX 2050 (laptop), 4096 MiB VRAM, WDDM |
| Driver / CUDA (driver-reported) | 581.29 / 13.0 |
| VRAM used at idle | ~1190 MiB (desktop apps) → ~2.5–2.9 GB free |
| OS | Windows 11 Home Single Language, 10.0.26300 |
| WSL | Version 2; default distro `docker-desktop` (Stopped); **no Ubuntu installed** |
| Python (Windows) | 3.11.9 |
| Node.js | 22.14.0 |
| Git | 2.56.0.windows.2 |

> Low VRAM (4 GB) and the missing WSL2 Ubuntu distro are the current Week-1 blockers. See `docs/` (to be added) and the prompt library for the full hardware profile.

## System Workflow

```mermaid
flowchart TD
    A[User Text Prompt] --> B[Prompt Processing]
    B --> C[Generative AI Engine]
    C --> D[3D Mesh Generation]
    D --> E[Texture Synthesis]
    E --> F[Mesh Optimization]
    F --> G[PBR Material Configuration]
    G --> H[GLB/GLTF Export]
    H --> I[Interactive 3D Viewer]
    I --> J[Download 3D Asset]
```

**Textual representation:**

```
User Text Prompt
       |
       v
Prompt Processing
       |
       v
Generative AI Engine
       |
       v
3D Mesh Generation
       |
       v
Texture Synthesis
       |
       v
Mesh Optimization
       |
       v
PBR Material Configuration
       |
       v
GLB/GLTF Export
       |
       v
Interactive 3D Viewer
       |
       v
Download 3D Asset
```

---

## Team Responsibilities

| Developer | GitHub Branch | Responsibility |
|-----------|---------------|----------------|
| Lakshay | `lakshay` | AI Engineering, Backend, Mesh Processing, Model Integration |
| Archita | `archita` | React Frontend, Three.js, 3D Visualization, UI Integration |

---

## Git Workflow

- **`main`** — Stable integration branch (protected, review required)
- **`lakshay`** — Lakshay's development branch
- **`archita`** — Archita's development branch

### Workflow Rules
1. Developers work on their respective feature branches (`lakshay` / `archita`)
2. All changes are pushed to the developer's branch
3. **Pull Requests** are used to integrate changes into `main`
4. Code review is required before merging
5. `main` should always be deployable

### Useful Git Commands

**Clone the repository:**
```bash
git clone https://github.com/lakshayporchattiwar-freelance/polygen-3d-asset-pipeline.git
cd polygen-3d-asset-pipeline
```

**Switch to your branch:**
```bash
# Lakshay
git switch lakshay

# Archita
git switch archita
```

**Pull latest updates:**
```bash
git pull origin YOUR_BRANCH
```

**Stage and commit changes:**
```bash
git add .
git commit -m "feat: describe your changes"
```

**Push changes:**
```bash
git push origin YOUR_BRANCH
```

**Create a Pull Request:**
1. Push your branch to GitHub
2. Open a PR from your branch (`lakshay` or `archita`) into `main`
3. Request review from the other developer
4. Merge after approval

---

## Development Roadmap

### Week 1 — Foundation
- Environment setup (Python, Node, GPU drivers)
- Model research and hardware compatibility testing
- Initial mesh generation from text prompts
- React 3D canvas with basic Three.js scene

### Week 2 — Core Pipeline
- Texture generation and UV mapping
- Mesh processing and validation
- Frontend-backend API integration
- Prompt-to-mesh endpoint

### Week 3 — Optimization & Quality
- Mesh optimization (decimation, LOD)
- PBR material system
- 3D viewer enhancements (IBL, post-processing)
- Quality assessment metrics

### Week 4 — Production Ready
- GLB/GLTF export pipeline
- End-to-end integration testing
- Performance profiling and optimization
- Documentation and final polishing

---

## Project Goals

Build a working **web-based platform** that:
1. Accepts natural-language prompts from users
2. Generates 3D geometry using state-of-the-art generative AI
3. Applies textures and PBR materials
4. Optimizes meshes for real-time use
5. Provides an interactive 3D preview in the browser
6. Allows one-click download of **production-ready GLB/GLTF assets**

---

## Development Status

> **Week 1 — Environment verification in progress.** Repository audit (P01-01) and hardware/GPU profiling (P02-01) completed. No application code or model integration yet.
>
> Observed environment: NVIDIA GeForce RTX 2050 (4 GB VRAM, driver 581.29, CUDA 13.0), Windows 11 Home Single Language (10.0.26300), WSL2 (no Ubuntu distro installed yet — blocker), Python 3.11.9, Node.js 22.14.0. VRAM headroom is low (~2.5–2.9 GB free at idle); model selection (OD-02) must be validated against this constraint. WSL2 Ubuntu install and model research (P03-01/P03-02) are the next steps.
>
> Actual model integration, pipeline implementation, and frontend development are **pending**.

---

## Repository Safety Guidelines

- ❌ **Do not** commit passwords, API keys, secrets, or access tokens
- ❌ **Do not** upload AI model weights
- ❌ **Do not** commit generated 3D assets unnecessarily
- ❌ **Do not** force-push to any branch
- ❌ **Do not** delete branches
- ❌ **Do not** overwrite existing code
- ❌ **Do not** modify unrelated files
- ❌ **Do not** push unfinished application code to `main`
- ✅ Use Pull Requests for all `main` integrations
- ✅ Keep `main` stable and deployable

---

## License

Proprietary — Infotact Solutions Internship Project