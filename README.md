# PolyGen — Generative Text-to-3D Asset Pipeline

> **Transforming Natural Language into Production-Ready 3D Assets.**

## Project Information

| Field | Details |
|---|---|
| Organization | Infotact Solutions |
| Project | Advanced Generative AI Engineering — Project 3 |
| Domain | Spatial Computing, Gaming & Generative 3D AI |
| Team | Lakshay & Archita |
| Project Status | Frontend Development in Progress |

---

## 1. Project Overview

PolyGen is an AI-powered platform designed to convert natural-language descriptions into usable 3D assets.

Users describe an object using a text prompt. The platform aims to generate an optimized, textured, downloadable 3D model suitable for games, simulations, AR/VR applications, and other 3D workflows.

The application combines React, Three.js, React Three Fiber, Python, FastAPI, and generative 3D AI technologies.

## 2. Problem Statement

Traditional 3D asset creation involves multiple time-consuming tasks:

- Manual 3D modeling and sculpting
- Geometry and mesh creation
- UV unwrapping and texture mapping
- PBR material configuration
- Polygon optimization
- GLB/GLTF export

PolyGen aims to simplify these processes through an integrated text-to-3D generation platform.

## 3. Proposed System Workflow

1. User enters a natural-language prompt.
2. Backend processes the prompt.
3. Generative AI produces 3D geometry.
4. Textures and materials are generated or applied.
5. Meshes are cleaned and validated.
6. Geometry is optimized.
7. PBR materials are configured.
8. The model is exported as GLB/GLTF.
9. The frontend displays an interactive 3D preview.
10. User downloads the generated asset.

## 4. Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Component-based UI development |
| JavaScript ES6+ | Frontend functionality |
| Vite | Development and build tooling |
| Three.js | 3D graphics rendering |
| React Three Fiber | React integration for Three.js |
| @react-three/drei | 3D controls and helper components |
| CSS3 | Responsive styling |

### Backend

| Technology | Purpose |
|---|---|
| Python | Backend development |
| FastAPI | API development and integration |

### Generative AI Candidates

- Microsoft TRELLIS
- OpenAI Shap-E
- Tencent Hunyuan3D
- TripoSR (image-to-3D workflow)

**Note:** These are candidate models. Final selection depends on hardware compatibility testing and implementation.

### 3D Processing

- Trimesh
- Open3D
- Blender and UV processing tools

### Output Formats

- GLB — Binary GLTF format
- GLTF — JSON-based 3D format

---

## 5. Frontend Development

**Developer:** Archita  
**Role:** Frontend Developer & 3D Visualization Engineer  
**Branch:** `archita`

The frontend uses a reusable React component architecture.

### 5.1 Prompt Input — `PromptPanel.jsx`

Features:

- Natural-language prompt input
- Prompt validation
- Sample prompt suggestions
- Quality selection interface
- Generate callback

### 5.2 Generation Status — `GenerationStatus.jsx`

Features:

- Idle, queued, processing, completed, and failed states
- Generation progress display
- Retry callback
- Preview and download actions

### 5.3 Interactive 3D Viewer — `ModelViewer.jsx`

Built using Three.js, React Three Fiber, and Drei.

Features:

- GLB/GLTF model loading
- Interactive rotation
- Zoom and pan controls
- OrbitControls integration
- Studio environment and lighting
- Loading state

### 5.4 Viewer Toolbar — `ModelToolbar.jsx`

Features:

- Reset camera view
- Toggle automatic rotation
- Toggle grid visibility
- Download GLB model

### 5.5 Model Information — `ModelInfoPanel.jsx`

Displays generated 3D asset information:

- Model name
- File format
- File size
- Model dimensions
- Polygon count

### 5.6 Empty Preview State — `ModelEmptyState.jsx`

Displays a placeholder before a model is generated or loaded.

Features:

- Empty preview message
- Text-to-3D feature highlights
- Generate action callback
- Disabled state while generating
- Responsive layout

### 5.7 Model Loading Component — `ModelLoading.jsx`

Provides a loading interface while a 3D asset is being prepared for visualization.

Features:

- Animated loading spinner
- Custom loading message
- Optional progress indicator
- Responsive loading layout
- Progress value validation

The component accepts loading information through React props.

### 5.8 Component Styling

The frontend uses separate CSS files for component-specific styling.

Current styles include:

- `ModelToolbar.css`
- `ModelInfoPanel.css`
- `ModelLoading.css`

Features:

- Responsive layouts
- Hover and active button states
- Loading animations
- Progress indicators
- Mobile-friendly styling
- Consistent dark-themed interface

---

## 6. Frontend Architecture

```text
React Application
       |
       v
Dashboard / Main Page
       |
       +-------------------------+
       |                         |
       v                         v
  PromptPanel              ModelEmptyState
       |
       v
  Generate Callback
       |
       v
 GenerationStatus
       |
       v
 Backend API Integration
       |
       v
 Generated Model URL
       |
       v
    ModelViewer
       |
       +--------------------------+
       |                          |
       v                          v
  ModelLoading               ModelToolbar
       |                          |
       +-------------+------------+
                     |
                     v
              ModelInfoPanel
                     |
                     v
               GLB Download
```

This architecture separates prompt entry, generation status, model loading, 3D visualization, viewer controls, and model metadata into reusable components.

---

## 7. Interactive 3D Visualization

The viewer is designed to support:

- GLB/GLTF model loading
- Interactive rotation
- Zoom and pan
- Camera reset
- Automatic rotation
- Grid visibility
- Studio lighting and environment
- Loading feedback
- Model information display
- GLB download

Required dependencies:

```bash
npm install three @react-three/fiber @react-three/drei
```

## 8. Frontend–Backend Integration

The planned integration workflow is:

1. User enters a prompt.
2. React submits the prompt to FastAPI.
3. Backend starts the generation task.
4. Frontend receives the job ID and generation status.
5. Frontend displays generation progress.
6. Backend returns the generated model URL.
7. React passes the URL to the 3D viewer.
8. The viewer displays the model.
9. User downloads the generated asset.

**Integration status:** Components provide props and callbacks for integration. Actual API requests, job polling, and complete end-to-end functionality must be tested with the backend.

## 9. Project Structure

The following is a reference structure. Adjust it to match the actual repository.

```text
polygen-3d-asset-pipeline/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── PromptPanel.jsx
│   │   │   ├── GenerationStatus.jsx
│   │   │   ├── ModelViewer.jsx
│   │   │   ├── ModelToolbar.jsx
│   │   │   ├── ModelInfoPanel.jsx
│   │   │   ├── ModelEmptyState.jsx
│   │   │   ├── ModelLoading.jsx
│   │   │   ├── ModelToolbar.css
│   │   │   ├── ModelInfoPanel.css
│   │   │   └── ModelLoading.css
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── index.html
│
├── backend/
├── docs/
└── README.md
```

## 10. Installation and Setup

### Prerequisites

- Node.js
- npm
- Python 3.11+
- Git
- VS Code

### Frontend Setup

```bash
cd frontend
npm install
npm install three @react-three/fiber @react-three/drei
npm run dev
```

Open the local URL shown in the terminal, usually `http://localhost:5173`.

### Backend Setup

Backend commands depend on the actual FastAPI entry point and requirements file.

Typical setup:

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

If the entry point is `main.py`:

```bash
uvicorn main:app --reload
```

---

## 11. Hardware and Development Environment

Observed environment from hardware profiling:

| Item | Value |
|---|---|
| GPU | NVIDIA GeForce RTX 2050 Laptop GPU |
| VRAM | 4 GB |
| Driver | 581.29 |
| Driver-reported CUDA | 13.0 |
| OS | Windows 11 Home Single Language |
| Python | 3.11.9 |
| Node.js | 22.14.0 |
| Git | 2.56.0.windows.2 |
| WSL | Version 2 |
| Ubuntu Distribution | Not installed at profiling time |

Available VRAM is limited. Generative model selection must account for hardware compatibility and memory requirements.

---

## 12. Team Responsibilities

| Developer | Branch | Responsibilities |
|---|---|---|
| Lakshay | `lakshay` | AI Engineering, Backend, Mesh Processing, Model Integration |
| Archita | `archita` | React Frontend, Three.js, 3D Visualization, UI Integration |

## 13. Git Workflow

### Switch to the frontend branch

```bash
git switch archita
```

### Pull latest updates

```bash
git pull origin archita
```

### Stage changes

```bash
git add .
```

### Commit changes

```bash
git commit -m "feat: describe your changes"
```

### Push changes

```bash
git push origin archita
```

### Pull Request Workflow

1. Push completed work to your assigned branch.
2. Open a Pull Request from `archita` into `main`.
3. Request code review.
4. Merge after approval.

Do not push unfinished changes directly to `main`.

---

## 14. Development Roadmap

### Week 1 — Foundation

- Environment setup and verification
- GPU profiling and model research
- React project foundation
- Initial 3D viewer setup

### Week 2 — Core Pipeline

- Prompt input interface
- Generation status component
- FastAPI integration
- Model loading and preview
- Texture and UV workflow

### Week 3 — Visualization and Optimization

- Interactive viewer improvements
- Camera and viewer controls
- Lighting and material improvements
- Model information display
- Loading and empty-state UI
- Mesh optimization integration
- Responsive UI improvements

### Week 4 — Production Readiness

- GLB/GLTF export integration
- Download functionality
- End-to-end testing
- Performance optimization
- Documentation and final polishing

---

## 15. Current Development Status

### Frontend Components Developed

- PromptPanel.jsx
- GenerationStatus.jsx
- ModelViewer.jsx
- ModelToolbar.jsx
- ModelInfoPanel.jsx
- ModelEmptyState.jsx
- ModelLoading.jsx

### Frontend Development Areas

- Prompt input interface
- Generation status display
- Interactive 3D viewer
- Camera and viewer controls
- Model metadata panel
- Empty preview state
- Loading feedback
- Responsive component styling

### Remaining Tasks

- Verify all components are integrated into the main dashboard.
- Connect prompt submission to the FastAPI backend.
- Implement and test actual generation status updates.
- Connect backend-generated model URLs to the viewer.
- Supply real model metadata.
- Test generated GLB/GLTF downloads.
- Complete end-to-end integration testing.

**Important:** The presence of individual UI components does not establish that the complete AI generation pipeline or backend integration is operational.

---

## 16. Repository Safety Guidelines

- Never commit passwords, API keys, secrets, or access tokens.
- Do not upload large AI model weights.
- Avoid committing generated 3D assets unnecessarily.
- Do not force-push to shared branches.
- Do not delete project branches.
- Do not overwrite existing code without checking it.
- Do not modify unrelated files.
- Do not push unfinished application code directly to `main`.
- Use Pull Requests for integration into `main`.

## 17. Project Goals

PolyGen aims to deliver a web-based platform that:

1. Accepts natural-language prompts.
2. Generates 3D geometry using generative AI.
3. Applies textures and PBR materials.
4. Optimizes 3D meshes.
5. Provides interactive browser-based 3D visualization.
6. Supports one-click GLB/GLTF downloads.

## 18. License

**Proprietary — Infotact Solutions Internship Project.**

---

*Developed as part of the Advanced Generative AI Engineering Project at Infotact Solutions.*
