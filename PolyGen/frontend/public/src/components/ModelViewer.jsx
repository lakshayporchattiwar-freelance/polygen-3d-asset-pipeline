
import React, { Suspense, useEffect, useState } from "react";

import { Canvas, useLoader } from "@react-three/fiber";

import {
  Center,
  Environment,
  Html,
  OrbitControls,
  useGLTF,
  useProgress,
} from "@react-three/drei";

import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { MTLLoader } from "three/examples/jsm/loaders/MTLLoader.js";

import ModelErrorBoundary from "./ModelErrorBoundary";
import "./ModelViewer.css";

// Detect model format
const getModelFormat = (url) => {
  if (!url) return null;

  const cleanUrl = url.split("?")[0].split("#")[0].toLowerCase();

  if (cleanUrl.endsWith(".obj")) return "OBJ";
  if (cleanUrl.endsWith(".glb")) return "GLB";
  if (cleanUrl.endsWith(".gltf")) return "GLTF";

  return null;
};

// Automatically find the matching MTL file
const getMTLUrl = (objUrl) => {
  if (!objUrl) return null;

  return objUrl.replace(/\.obj(?=([?#]|$))/i, ".mtl");
};

// Loading indicator
function LoadingIndicator() {
  const { progress } = useProgress();

  return (
    <Html center>
      <div className="model-loading">
        <div className="model-spinner"></div>
        <p>Loading model... {Math.round(progress)}%</p>
      </div>
    </Html>
  );
}

// OBJ loader with MTL materials and textures
function LoadedTexturedOBJ({ url, materialUrl, onLoad }) {
  // Load the material file. MTLLoader also loads images
  // referenced inside the MTL file, such as PNG and JPG.
  const materials = useLoader(MTLLoader, materialUrl);

  useEffect(() => {
    materials.preload();
  }, [materials]);

  // Apply loaded materials to the OBJ model
  const object = useLoader(
    OBJLoader,
    url,
    (loader) => {
      loader.setMaterials(materials);
    }
  );

  useEffect(() => {
    if (object && onLoad) {
      onLoad(object);
    }
  }, [object, onLoad]);

  return (
    <Center>
      <primitive object={object} />
    </Center>
  );
}

// OBJ loader without MTL
function LoadedPlainOBJ({ url, onLoad }) {
  const object = useLoader(OBJLoader, url);

  useEffect(() => {
    if (object && onLoad) {
      onLoad(object);
    }
  }, [object, onLoad]);

  return (
    <Center>
      <primitive object={object} />
    </Center>
  );
}

// GLB / GLTF loader
function LoadedGLTF({ url, onLoad }) {
  const { scene } = useGLTF(url);

  useEffect(() => {
    if (scene && onLoad) {
      onLoad(scene);
    }
  }, [scene, onLoad]);

  return (
    <Center>
      <primitive object={scene} />
    </Center>
  );
}

// Main viewer
export default function ModelViewer({
  modelUrl,
  materialUrl,
  onLoad,
  onError,
  autoRotate = false,
  showGrid = true,
}) {
  const [retryKey, setRetryKey] = useState(0);
  const [error, setError] = useState(null);

  const format = getModelFormat(modelUrl);

  // If materialUrl is not supplied, derive it from the OBJ URL.
  // Set materialUrl={null} to load an OBJ without an MTL file.
  const resolvedMaterialUrl =
    materialUrl === null
      ? null
      : materialUrl || getMTLUrl(modelUrl);

  const hasMaterials =
    format === "OBJ" && Boolean(resolvedMaterialUrl);

  useEffect(() => {
    setError(null);
    setRetryKey((previous) => previous + 1);
  }, [modelUrl, resolvedMaterialUrl]);

  const handleRetry = () => {
    setError(null);

    if (format === "GLB" || format === "GLTF") {
      useGLTF.clear(modelUrl);
    }

    if (format === "OBJ") {
      useLoader.clear(OBJLoader, modelUrl);

      if (resolvedMaterialUrl) {
        useLoader.clear(MTLLoader, resolvedMaterialUrl);
      }
    }

    setRetryKey((previous) => previous + 1);
  };

  const handleError = (err) => {
    const message =
      err?.message || "Unable to load the 3D model.";

    setError(message);

    if (onError) {
      onError(err);
    }
  };

  if (!modelUrl) {
    return (
      <div className="model-viewer-container">
        <div className="model-empty-state">
          <h3>No 3D Model Selected</h3>
          <p>Your generated model will appear here.</p>
        </div>
      </div>
    );
  }

  if (!format) {
    return (
      <div className="model-viewer-container">
        <div className="model-error-state">
          <h3>Unsupported File Format</h3>
          <p>Supported formats: OBJ, GLB and GLTF.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="model-viewer-container">
      <div className="model-viewer-header">
        <span>3D MODEL PREVIEW</span>

        <span className="model-format">
          {format}
          {hasMaterials ? " + MTL" : ""}
        </span>
      </div>

      <div className="model-canvas">
        {error ? (
          <div className="model-error-state">
            <h3>Unable to Load Model</h3>
            <p>{error}</p>
            <button onClick={handleRetry}>
              Retry Loading
            </button>
          </div>
        ) : (
          <Canvas
            key={retryKey}
            camera={{ position: [4, 3, 5], fov: 45 }}
            shadows
          >
            <color attach="background" args={["#171923"]} />

            <ambientLight intensity={1.2} />

            <directionalLight
              position={[5, 5, 5]}
              intensity={2}
              castShadow
            />

            <directionalLight
              position={[-5, 3, -5]}
              intensity={1}
            />

            <Suspense fallback={<LoadingIndicator />}>
              <ModelErrorBoundary
                key={retryKey}
                fallback={null}
                onError={handleError}
              >
                {format === "OBJ" && hasMaterials && (
                  <LoadedTexturedOBJ
                    url={modelUrl}
                    materialUrl={resolvedMaterialUrl}
                    onLoad={onLoad}
                  />
                )}

                {format === "OBJ" && !hasMaterials && (
                  <LoadedPlainOBJ
                    url={modelUrl}
                    onLoad={onLoad}
                  />
                )}

                {(format === "GLB" || format === "GLTF") && (
                  <LoadedGLTF
                    url={modelUrl}
                    onLoad={onLoad}
                  />
                )}

                <Environment preset="studio" />
              </ModelErrorBoundary>
            </Suspense>

            <OrbitControls
              makeDefault
              enableDamping
              dampingFactor={0.08}
              minDistance={1}
              maxDistance={20}
              autoRotate={autoRotate}
              autoRotateSpeed={2}
            />

            {showGrid && (
              <gridHelper
                args={[10, 10, "#555555", "#333333"]}
              />
            )}
          </Canvas>
        )}
      </div>

      <div className="model-viewer-footer">
        <span>Drag to rotate</span>
        <span>Scroll to zoom</span>
        <span>Right-click to move</span>
      </div>
    </div>
  );
}
