# PolyGen — Generative Text-to-3D Asset Pipeline

> **Transforming Natural Language into Production-Ready 3D Assets.**

## Project Information

| Field | Details |
|---|---|
| Organization | Infotact Solutions |
| Project | Advanced Generative AI Engineering — Project 3 |
| Domain | Spatial Computing, Gaming & Generative 3D AI |
| Team | Lakshay & Archita |
| Project Status | Frontend Development & Integration in Progress |

---

## 1. Project Overview

**PolyGen** is an AI-powered platform designed to convert natural-language descriptions into usable 3D assets.

Users enter a text prompt describing an object, and the platform is designed to generate an optimized, textured, downloadable 3D model. Generated assets are intended for use in games, simulations, AR/VR applications, and other 3D workflows.

The application combines a React-based frontend, interactive 3D visualization using Three.js, and a Python FastAPI backend with generative AI models.

## 2. Problem Statement

Traditional 3D asset creation requires specialized knowledge and time-consuming workflows, including:

- Manual 3D modeling and sculpting
- Geometry and mesh creation
- UV unwrapping and texture mapping
- PBR material configuration
- Polygon optimization
- GLB/GLTF export

PolyGen aims to simplify this process by providing a unified text-to-3D generation and visualization platform.

## 3. Proposed Solution

The proposed PolyGen workflow consists of:

1. **Prompt Input:** Users enter a natural-language description.
2. **Prompt Processing:** The prompt is prepared for the generation engine.
3. **3D Generation:** The AI engine generates the 3D geometry.
4. **Texture Synthesis:** Textures and materials are applied.
5. **Mesh Processing:** Generated geometry is validated and cleaned.
6. **Optimization:** Polygon reduction and other optimization operations are performed.
7. **Material Configuration:** PBR materials are configured.
8. **Export:** The model is exported in GLB/GLTF format.
9. **3D Preview:** Users inspect the model in an interactive browser-based viewer.
10. **Download:** Users download the generated 3D asset.

## 4. Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Component-based frontend development |
| JavaScript (ES6+) | Frontend functionality |
| Three.js | 3D graphics rendering |
| React Three Fiber | React renderer for Three.js |
| @react-three/drei | 3D helpers, environment and controls |
| CSS3 | Styling and responsive layouts |
| Vite | Frontend development and build tooling |

### Backend

| Technology | Purpose |
|---|---|
| Python | Backend development |
| FastAPI | REST API and generation endpoints |

### Generative AI Candidates

- Microsoft TRELLIS
- OpenAI Shap-E
- Tencent Hunyuan3D
- TripoSR (image-to-3D workflow)

**Note:** Model selection and hardware compatibility testing are ongoing. These candidates should not be considered integrated until implementation and testing are completed.

### 3D Processing

- Trimesh
- Open3D
- Blender and UV processing tools

### Output Formats

- GLB — preferred binary 3D asset format
- GLTF — JSON-based 3D asset format

---

## 5. Frontend Development — Archita

**Role: Frontend Developer & 3D Visualization Engineer**

The frontend is responsible for providing an intuitive interface through which users can enter prompts, monitor generation progress, preview generated models, inspect model information, and download 3D assets.

### 5.1 Prompt Input Component — `PromptPanel.jsx`

Provides the user interface for entering natural-language descriptions of 3D objects.

Features:

- Text prompt input
- Prompt validation
- Sample prompt suggestions
- Quality selection interface
- Generate action through a parent callback

### 5.2 Generation Status Component — `GenerationStatus.jsx`

Displays the current state of the 3D generation process.

Features:

- Idle state
- Queued state
- Processing state
- Completed state
- Failed state
- Generation progress display
- Retry callback
- Preview and download actions

The component receives generation state and related callbacks from its parent component.

### 5.3 Interactive 3D Viewer — `ModelViewer.jsx`

Provides browser-based visualization of generated 3D models using Three.js and React Three Fiber.

Features:

- GLB/GLTF model loading
- Interactive model rotation
- Zoom and pan controls
- OrbitControls integration
- Studio environment and lighting
- Loading state
- Real-time 3D preview

Required packages:

```bash
npm install three @react-three/fiber @react-three/drei
```

### 5.4 3D Viewer Toolbar — `ModelToolbar.jsx`

Provides additional controls for interacting with the 3D viewer.

Features:

- Reset camera view
- Toggle automatic model rotation
- Show or hide the grid
- Download the GLB model
- Disabled download state when no model is available

### 5.5 Model Information Panel — `ModelInfoPanel.jsx`

Displays relevant information about the generated 3D asset.

Information fields:

- Model name
- File format
- File size
- Model dimensions
- Polygon count

The component accepts metadata through props so that actual model information can be supplied by the parent component.

### 5.6 Responsive Styling — `ModelToolbar.css`

Provides styling for the viewer toolbar and model information panel.

Features:

- Responsive layout
- Button hover effects
- Active and disabled button states
- Mobile-friendly design
- Consistent dark-themed interface

**Note:** The model information panel styles are currently included in the shared stylesheet. They can be moved into a separate CSS file as the frontend structure evolves.

---

## 6. Frontend Architecture

The frontend follows a reusable, component-based React architecture.

```text
React Application
       |
       v
Dashboard / Main Page
       |
       +----------------------+
       |                      |
       v                      v
 PromptPanel          GenerationStatus
       |                      |
       v                      v
 User Prompt             Progress State
       |                      |
       +----------+-----------+
                  |
                  v
          Backend API Layer
                  |
                  v
          Generated Model URL
                  |
                  v
             ModelViewer
                  |
          +-------+--------+
          |                |
          v                v
     ModelToolbar    ModelInfoPanel
          |                |
          v                v
   Viewer Controls    Model Metadata
          |
          v
      GLB Download
```

This architecture separates prompt input, generation status, model visualization, viewer controls, and model information into reusable components.

---

## 7. Interactive 3D Viewer

The 3D viewer is one of the primary frontend modules of PolyGen.

It is designed to support:

- Loading generated `.glb` and `.gltf` models
- Rotating models through mouse interaction
- Zooming in and out
- Panning around the model
- Resetting the camera
- Automatic rotation
- Grid visibility controls
- Studio lighting and environment rendering
- Downloading the generated GLB asset

The viewer uses:

- Three.js for 3D rendering
- React Three Fiber for React integration
- Drei for controls and environment helpers

---

## 8. Frontend and Backend Integration

The frontend is designed to communicate with the FastAPI backend.

Expected integration workflow:

1. User enters a prompt.
2. React frontend sends the prompt to the backend.
3. Backend starts the 3D generation task.
4. Frontend receives generation status and progress information.
5. Backend provides the generated model URL when processing is complete.
6. Frontend passes the model URL to the 3D viewer.
7. The user previews and downloads the generated model.

**Integration status:** Frontend components provide callback-based interfaces. Actual API requests, job polling, and end-to-end integration must be connected and tested with the backend before being considered complete.

---

## 9. Project Structure

The frontend components are organized as reusable modules.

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
│   │   │   └── ModelToolbar.css
│   │   │
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── ...
│   │
│   ├── package.json
│   └── index.html
│
├── backend/
│   └── ...
│
├── docs/
│   └── ...
│
└── README.md
```

*This is a reference structure. Adjust the paths to match the actual repository layout.*

---

## 10. Installation and Setup

### Prerequisites

- Node.js
- npm
- Python 3.11+
- Git
- VS Code

### Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Install 3D visualization dependencies:

```bash
npm install three @react-three/fiber @react-three/drei
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

### Backend Setup

Backend setup depends on the FastAPI implementation and its requirements file.

Typical commands:

```bash
cd backend
python -m venv venv
```

Activate the environment on Windows:

```bash
venv\Scripts\activate
```

Install dependencies if `requirements.txt` is available:

```bash
pip install -r requirements.txt
```

Start the FastAPI server if the application entry point is `main.py`:

```bash
uvicorn main:app --reload
```

---

## 11. Hardware and Development Environment

Observed environment (P02-01):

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
| Ubuntu Distribution | Not installed at time of profiling |

**Hardware consideration:** Available VRAM is limited, with approximately 2.5–2.9 GB free at idle during profiling. Generative model selection must account for this limitation.

---

## 12. Team Responsibilities

| Developer | Branch | Responsibility |
|---|---|---|
| Lakshay | `lakshay` | AI Engineering, Backend, Mesh Processing, Model Integration |
| Archita | `archita` | React Frontend, Three.js, 3D Visualization, UI Integration |

---

## 13. Git Workflow

The project uses separate development branches.

| Branch | Purpose |
|---|---|
| `main` | Stable integration branch |
| `lakshay` | Backend and AI development |
| `archita` | Frontend and 3D visualization development |

### Switch to your branch

```bash
git switch archita
```

### Pull the latest changes

```bash
git pull origin archita
```

### Stage your changes

```bash
git add .
```

### Commit your changes

```bash
git commit -m "feat: describe your changes"
```

### Push your branch

```bash
git push origin archita
```

### Pull Request Workflow

1. Complete your work on your assigned branch.
2. Commit and push changes to GitHub.
3. Create a Pull Request from `archita` into `main`.
4. Request code review.
5. Merge after approval.

**Important:** Do not push unfinished work directly to `main`.

---

## 14. Development Roadmap

### Week 1 — Foundation

- Environment setup and verification
- GPU and hardware profiling
- AI model research
- React frontend foundation
- Initial 3D viewer setup

### Week 2 — Core Pipeline

- Prompt input interface
- Generation status component
- FastAPI integration
- Model loading and preview
- Texture generation and UV mapping

### Week 3 — Visualization and Optimization

- Interactive 3D viewer improvements
- Camera and viewer controls
- Lighting and material improvements
- Model information display
- Mesh optimization integration
- Responsive frontend improvements

### Week 4 — Production Readiness

- GLB/GLTF export integration
- Download functionality
- Frontend-backend integration testing
- Performance optimization
- UI testing and bug fixes
- Documentation and final polishing

---

## 15. Current Development Status

### Frontend Progress

The frontend component development includes:

- Prompt input interface
- Generation status and progress UI
- Interactive GLB/GLTF model viewer
- Camera reset and viewer toolbar
- Automatic rotation and grid controls
- GLB download action
- Model information panel
- Responsive toolbar styling

### Remaining Work

- Connect frontend components into the complete dashboard.
- Connect prompt submission to the FastAPI backend.
- Implement and test actual generation status updates.
- Connect generated model URLs to the viewer.
- Validate real model metadata.
- Test GLB/GLTF downloads using backend-generated assets.
- Complete end-to-end integration testing.

### Backend and AI Progress

The generative AI model selection, backend pipeline, texture synthesis, and mesh optimization must be validated separately. The project brief identifies these as development tasks; frontend components alone do not establish that the complete generation pipeline is operational.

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

---

## 17. Project Goals

PolyGen aims to deliver a web-based platform that:

1. Accepts natural-language prompts.
2. Generates 3D geometry using generative AI.
3. Applies textures and PBR materials.
4. Optimizes 3D meshes.
5. Provides interactive browser-based 3D visualization.
6. Supports GLB/GLTF model downloads.

---

## 18. License

**Proprietary — Infotact Solutions Internship Project.**

---

*Developed as part of the Advanced Generative AI Engineering Project at Infotact Solutions.*
