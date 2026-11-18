# PolyGen — Generative Text-to-3D Asset Pipeline

## 1. Project Overview

PolyGen is a generative 3D asset platform designed to transform natural-language prompts into 3D models. Users can enter a text description, generate a 3D asset, preview it in an interactive viewer, and download the resulting file.

**Organization:** Infotact Solutions  
**Team:** Lakshay and Archita

## 2. Project Objectives

- Generate 3D assets from text prompts.
- Provide an interactive 3D model preview.
- Support GLB/GLTF model visualization.
- Display model information such as file format, dimensions, file size, and polygon count.
- Provide loading, progress, and error feedback.
- Allow users to download generated 3D assets.

## 3. Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, JavaScript, CSS |
| 3D Visualization | Three.js, React Three Fiber, React Three Drei |
| Backend | Python, FastAPI |
| 3D Processing | Trimesh, Open3D, Blender |
| AI Model Research | Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D |
| Output Format | GLB, GLTF |
| Development Tools | VS Code, Git, GitHub, Node.js |

## 4. Project Workflow

1. User enters a text prompt.
2. The frontend sends the request to the backend.
3. The AI generation pipeline processes the prompt.
4. The system generates and processes the 3D asset.
5. The generated model is exported in GLB/GLTF format.
6. The frontend loads the model in the interactive 3D viewer.
7. The user previews and downloads the generated asset.

## 5. Frontend Development

Archita is responsible for frontend development and 3D visualization.

### Frontend Components

| Component | Purpose |
|---|---|
| PromptPanel.jsx | Accepts user prompts and generation options. |
| GenerationStatus.jsx | Displays generation status and progress information. |
| ModelViewer.jsx | Displays GLB/GLTF models using React Three Fiber. |
| ModelToolbar.jsx | Provides viewer controls such as camera reset, grid toggle, and auto-rotation. |
| ModelInfoPanel.jsx | Displays model name, format, file size, dimensions, and polygon count. |
| ModelEmptyState.jsx | Displays the initial state before a model is available. |
| ModelLoading.jsx | Displays a loading indicator and optional progress percentage. |
| ModelErrorState.jsx | Displays model-loading errors and provides a retry action. |

### 3D Viewer Features

- Interactive model rotation.
- Zoom and camera controls.
- GLB/GLTF model loading.
- Lighting and environment setup.
- Model preview and toolbar controls.
- Model information display.
- Loading and error states.

## 6. Suggested Frontend Folder Structure

```text
frontend/
├── src/
│   ├── components/
│   │   ├── PromptPanel.jsx
│   │   ├── GenerationStatus.jsx
│   │   ├── ModelViewer.jsx
│   │   ├── ModelToolbar.jsx
│   │   ├── ModelToolbar.css
│   │   ├── ModelInfoPanel.jsx
│   │   ├── ModelInfoPanel.css
│   │   ├── ModelEmptyState.jsx
│   │   ├── ModelLoading.jsx
│   │   ├── ModelLoading.css
│   │   ├── ModelErrorState.jsx
│   │   └── ModelErrorState.css
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── README.md
```

This is a reference structure. Keep the actual paths and existing project files in your repository.

## 7. Frontend Installation

Install the frontend dependencies from the frontend directory:

```bash
npm install
```

Install the 3D visualization packages if they are not already present:

```bash
npm install three @react-three/fiber @react-three/drei
```

Start the development server:

```bash
npm run dev
```

## 8. Team Responsibilities

**Archita — Frontend Developer & 3D Visualization Engineer**
- React frontend and dashboard development.
- Prompt input and generation status UI.
- Three.js and React Three Fiber integration.
- Interactive 3D model viewer.
- Model information, loading, and error interfaces.
- Frontend integration with backend APIs.

**Lakshay — Backend and AI Development**
- Backend API development using FastAPI.
- Text-to-3D model generation pipeline.
- AI model evaluation and integration.
- 3D asset processing and export.
- Backend support for frontend integration.

## 9. Current Frontend Progress — 18 November 2026

The frontend component work includes:
- Prompt input interface.
- Generation status interface.
- Interactive 3D model viewer.
- Model toolbar controls.
- Model information panel.
- Empty preview state.
- Model loading indicator.
- Model error and retry interface.

The components are designed to be reusable and connected through React props and callbacks.

**Integration note:** Component development does not automatically mean that the complete backend-to-frontend generation workflow is integrated. API connectivity, real generation progress, error handling, and model download must be verified with the actual backend.

## 10. Future Improvements

- Connect prompt submission to the backend API.
- Display real-time generation progress.
- Connect model-loading errors to actual viewer failures.
- Integrate generated GLB/GLTF URLs.
- Display actual model metadata.
- Test the complete generation, preview, and download workflow.
- Improve responsive dashboard design.

## 11. Git Workflow

Work on the assigned frontend branch:

```bash
git switch archita
git pull origin archita
```

Commit only the files related to your changes:

```bash
git add src/components/ModelErrorState.jsx src/components/ModelErrorState.css
git commit -m "feat: add 3D model error state with retry action"
git push origin archita
```

Do not push directly to the protected `main` branch. Use a pull request for integration.

## 12. Project Goal

PolyGen aims to provide a complete text-to-3D experience where users can generate, visualize, inspect, and download 3D assets through a simple and interactive web application.
