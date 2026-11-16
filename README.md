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

## 1. Project Overview

PolyGen is an AI-powered platform designed to transform natural-language descriptions into usable 3D assets.

Users describe an object through a text prompt. The platform is designed to generate a 3D model, provide an interactive browser-based preview, display model information, and support GLB/GLTF downloads.

The project combines React, Three.js, React Three Fiber, Python, FastAPI, and generative 3D AI technologies.

## 2. Problem Statement

Traditional 3D asset creation requires specialized knowledge and time-consuming processes, including:

- Manual 3D modeling and sculpting
- Geometry and mesh creation
- UV unwrapping and texture mapping
- PBR material configuration
- Polygon optimization
- GLB/GLTF export

PolyGen aims to simplify these processes through an integrated text-to-3D generation platform.

## 3. Proposed Workflow

1. User enters a natural-language prompt.
2. The prompt is processed by the backend.
3. A generative AI model creates 3D geometry.
4. Textures and materials are generated or applied.
5. The mesh is cleaned and validated.
6. Geometry is optimized.
7. PBR materials are configured.
8. The model is exported as GLB/GLTF.
9. The frontend displays the generated model.
10. The user previews and downloads the asset.

## 4. Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Component-based UI development |
| JavaScript ES6+ | Frontend functionality |
| Vite | Development server and build tooling |
| Three.js | 3D graphics rendering |
| React Three Fiber | React integration for Three.js |
| @react-three/drei | 3D controls and helper components |
| CSS3 | Styling and responsive layouts |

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

**Note:** These are candidate technologies. Model selection and hardware compatibility testing are required before claiming integration.

### 3D Processing

- Trimesh
- Open3D
- Blender and UV processing tools

### Output Formats

- GLB — Binary GLTF format
- GLTF — JSON-based 3D format

## 5. Frontend Development

**Developer:** Archita  
**Role:** Frontend Developer & 3D Visualization Engineer  
**Git Branch:** `archita`

The frontend is designed using a reusable React component architecture.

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

The component receives generation status and callbacks from its parent component.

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

Provides controls for interacting with the 3D viewer.

Features:

- Reset camera view
- Toggle automatic rotation
- Toggle grid visibility
- Download GLB model

### 5.5 Model Information — `ModelInfoPanel.jsx`

Displays information about the generated 3D asset.

Information fields:

- Model name
- File format
- File size
- Model dimensions
- Polygon count

The component accepts metadata through React props.

### 5.6 Empty Preview State — `ModelEmptyState.jsx`

Displays a placeholder interface before a 3D model is available.

Features:

- Empty preview message
- Text-to-3D feature highlights
- Generate action callback
- Generation button disabled state
- Responsive layout

This component improves the initial user experience by explaining what will appear in the preview area before a model is generated.

### 5.7 Responsive Styling

The frontend includes responsive styling for the viewer toolbar, model information panel, and empty preview state.

Features:

- Flexible layouts
- Hover and active button states
- Disabled button states
- Mobile-friendly arrangements
- Consistent dark-themed interface

## 6. Frontend Architecture

```text
React Application
       |
       v
Dashboard / Main Page
       |
       +------------------------+
       |                        |
       v                        v
  PromptPanel             ModelEmptyState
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
       +-----------------------+
       |                       |
       v                       v
 ModelToolbar            ModelInfoPanel
       |
       v
 Camera / Grid / Rotation
       |
       v
    GLB Download
```

The application separates prompt entry, generation status, 3D visualization, viewer controls, and model metadata into reusable components.

## 7. 3D Visualization

The 3D viewer is designed to provide browser-based inspection of generated models.

Supported functionality includes:

- GLB/GLTF model loading
- Model rotation
- Zoom and pan
- Camera reset
- Automatic rotation control
- Grid visibility control
- Studio environment and lighting
- Model preview
- GLB download

Required dependencies:

```bash
npm install three @react-three/fiber @react-three/drei
```

## 8. Frontend–Backend Integration

The planned integration workflow is:

1. User enters a prompt.
2. React submits the prompt to the FastAPI backend.
3. Backend starts the generation process.
4. Frontend receives the job ID and status.
5. Frontend updates the generation progress.
6. Backend returns the generated model URL.
7. React passes the URL to the 3D viewer.
8. User previews and downloads the model.

**Integration status:** The frontend components expose callbacks and props for integration. Actual API requests, status polling, and complete end-to-end functionality must be verified against the backend implementation.

## 9. Project Structure

The following is a reference structure. Actual repository paths may differ.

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
│   │   │   └── ModelToolbar.css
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

### Frontend

```bash
cd frontend
npm install
npm install three @react-three/fiber @react-three/drei
npm run dev
```

Open the local URL displayed in the terminal, usually `http://localhost:5173`.

### Backend

Backend commands depend on the actual FastAPI entry point and requirements file.

Typical setup:

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

If the application entry point is `main.py`:

```bash
uvicorn main:app --reload
```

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

## 12. Team Responsibilities

| Developer | Branch | Responsibilities |
|---|---|---|
| Lakshay | `lakshay` | AI Engineering, Backend, Mesh Processing, Model Integration |
| Archita | `archita` | React Frontend, Three.js, 3D Visualization, UI Integration |

## 13. Git Workflow

The project uses separate development branches.

| Branch | Purpose |
|---|---|
| `main` | Stable integration branch |
| `lakshay` | Backend and AI development |
| `archita` | Frontend and 3D visualization development |

Switch to the frontend branch:

```bash
git switch archita
```

Pull the latest updates:

```bash
git pull origin archita
```

Stage changes:

```bash
git add .
```

Commit changes:

```bash
git commit -m "feat: describe your changes"
```

Push changes:

```bash
git push origin archita
```

### Pull Request Workflow

1. Push completed work to the assigned branch.
2. Open a Pull Request from `archita` into `main`.
3. Request review from the other developer.
4. Merge after approval.

Do not push unfinished changes directly to `main`.

## 14. Development Roadmap

### Week 1 — Foundation

- Environment setup
- GPU profiling and model research
- React project foundation
- Initial 3D viewer setup

### Week 2 — Core Pipeline

- Prompt input interface
- Generation status interface
- FastAPI integration
- Model loading and preview
- Texture and UV workflow

### Week 3 — Visualization and Optimization

- Interactive 3D viewer improvements
- Camera and viewer controls
- Lighting and material improvements
- Model information display
- Mesh optimization integration
- Responsive UI improvements

### Week 4 — Production Readiness

- GLB/GLTF export integration
- Download functionality
- End-to-end testing
- Performance optimization
- Documentation and final polishing

## 15. Current Development Status

### Frontend Components Developed

- PromptPanel.jsx
- GenerationStatus.jsx
- ModelViewer.jsx
- ModelToolbar.jsx
- ModelInfoPanel.jsx
- ModelEmptyState.jsx

### Frontend Work

- Reusable React components
- Prompt input interface
- Generation status interface
- Interactive 3D viewer
- Camera and viewer controls
- Model information display
- Empty preview state
- Responsive component styling

### Remaining Tasks

- Verify all components are integrated into the main dashboard.
- Connect prompt submission to the FastAPI backend.
- Implement and test generation status updates.
- Connect backend-generated model URLs to the viewer.
- Validate real model metadata.
- Test generated GLB/GLTF downloads.
- Complete end-to-end integration testing.

**Important:** Component development does not by itself establish that the complete AI generation pipeline or backend integration is operational.

## 16. Repository Safety Guidelines

- Never commit passwords, API keys, secrets, or access tokens.
- Do not upload large AI model weights.
- Avoid committing generated 3D assets unnecessarily.
- Do not force-push to shared branches.
- Do not delete project branches.
- Do not overwrite existing code without checking it.
- Do not modify unrelated files.
- Do not push unfinished code directly to `main`.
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
