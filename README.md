# PolyGen — Generative Text-to-3D Asset Pipeline

## 1. Project Overview

PolyGen is a generative 3D asset platform that aims to transform natural-language prompts into 3D models. Users can enter a text description, generate a 3D asset, preview it through an interactive viewer, inspect its properties, and download the generated file.

**Organization:** Infotact Solutions  
**Team:** Lakshay and Archita

## 2. Project Objectives

- Generate 3D assets from text prompts.
- Provide an interactive 3D model preview.
- Support GLB and GLTF model visualization.
- Display model information such as file format, dimensions, file size, and polygon count.
- Provide loading, progress, and error feedback.
- Combine model preview and model information into a single interface.
- Allow users to download generated 3D assets.

## 3. Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, JavaScript, CSS |
| 3D Visualization | Three.js, React Three Fiber, React Three Drei |
| Backend | Python, FastAPI |
| 3D Processing | Trimesh, Open3D, Blender |
| AI Model Research | Microsoft TRELLIS, OpenAI Shap-E, Tencent Hunyuan3D |
| Output Formats | GLB, GLTF |
| Development Tools | VS Code, Git, GitHub, Node.js |

## 4. Proposed Project Workflow

1. User enters a text prompt.
2. Frontend submits the prompt to the backend.
3. AI generation pipeline processes the prompt.
4. System generates and processes the 3D asset.
5. Generated model is exported in GLB/GLTF format.
6. Frontend loads the model in the interactive 3D viewer.
7. User inspects model information.
8. User previews and downloads the generated asset.

## 5. Frontend Development

**Role: Archita — Frontend Developer & 3D Visualization Engineer**

### Developed frontend components

| Component | Purpose |
|---|---|
| PromptPanel.jsx | Accepts text prompts and generation options. |
| GenerationStatus.jsx | Displays generation status and progress information. |
| ModelViewer.jsx | Loads and displays GLB/GLTF models using React Three Fiber. |
| ModelToolbar.jsx | Provides viewer controls such as camera reset, grid toggle, and auto-rotation. |
| ModelInfoPanel.jsx | Displays model name, format, file size, dimensions, and polygon count. |
| ModelEmptyState.jsx | Displays the initial preview state before a model is available. |
| ModelLoading.jsx | Displays a loading indicator and optional progress percentage. |
| ModelErrorState.jsx | Displays model-loading errors and provides a retry action. |
| ModelPreviewPanel.jsx | Combines the interactive 3D viewer and model information into one panel. |

### 3D Viewer Features

- GLB/GLTF model loading.
- Interactive model rotation.
- Zoom and camera controls.
- Lighting and studio environment.
- Loading progress display.
- Error display and retry interface.
- Model preview and information panel.
- Responsive preview layout.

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
│   │   ├── ModelErrorState.css
│   │   ├── ModelPreviewPanel.jsx
│   │   └── ModelPreviewPanel.css
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── README.md
```

This is a reference structure. Follow the actual folder structure in the repository if it is different.

## 7. Installation and Setup

Open the frontend project directory and install dependencies:

```bash
npm install
```

Install the 3D visualization libraries if they are not already installed:

```bash
npm install three @react-three/fiber @react-three/drei
```

Start the frontend development server:

```bash
npm run dev
```

## 8. Model Preview Integration

The `ModelPreviewPanel` component combines the viewer and model information panel.

Example:

```jsx
<ModelPreviewPanel
  modelUrl={generatedModelUrl}
  modelName="Medieval Sword"
  format="GLB"
  fileSize="2.5 MB"
  dimensions="2 x 0.2 x 0.1"
  polygonCount="15,000"
/>
```

The model URL and metadata should be supplied by the application or backend integration. The example values are placeholders.

## 9. Team Responsibilities

### Archita — Frontend Developer & 3D Visualization Engineer

- React frontend and dashboard development.
- Prompt input and generation status interfaces.
- Three.js and React Three Fiber integration.
- Interactive 3D model viewer.
- Model information and preview interfaces.
- Loading and error-state components.
- Frontend integration with backend APIs.

### Lakshay — Backend and AI Development

- FastAPI backend development.
- Text-to-3D generation pipeline.
- AI model evaluation and integration.
- 3D asset processing and export.
- Backend support for frontend integration.

## 10. Current Development Progress — 19 November 2026

The frontend component work includes:

- Prompt input interface.
- Generation status interface.
- Interactive GLB/GLTF viewer.
- Model toolbar controls.
- Model information panel.
- Empty preview state.
- Model loading indicator.
- Model error and retry interface.
- Combined model preview and information panel.

The components are designed to be reusable and communicate through React props and callbacks.

**Integration status:** The component layer has been developed, but the complete backend-to-frontend workflow must still be verified. Actual API connectivity, generation progress, model metadata, error recovery, and download functionality should be tested with the integrated backend.

## 11. Future Improvements

- Connect prompt submission to the backend API.
- Display real-time generation progress.
- Load generated model URLs from backend responses.
- Display actual model metadata.
- Improve model-loading error recovery.
- Connect download controls to generated assets.
- Test the complete generation, preview, and download workflow.
- Improve responsive dashboard design.

## 12. Git Workflow

Work on the assigned frontend branch:

```bash
git switch archita
git pull origin archita
```

Commit only the files related to your changes:

```bash
git add src/components/ModelPreviewPanel.jsx
git add src/components/ModelPreviewPanel.css
git commit -m "feat: add combined 3D model preview panel"
git push origin archita
```

Use a pull request to integrate changes into the protected `main` branch. Do not push directly to `main`.

## 13. Project Goal

PolyGen aims to provide a complete text-to-3D experience where users can generate, visualize, inspect, and download 3D assets through a simple and interactive web application.
