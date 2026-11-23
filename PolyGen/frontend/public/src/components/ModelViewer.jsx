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

// Detect model format from URL
const getModelFormat = (url) => {
  if (!url) return null;

  const cleanUrl = url.split("?")[0].split("#")[0].toLowerCase();

  if (cleanUrl.endsWith(".obj")) return "OBJ";
  if (cleanUrl.endsWith(".glb")) return "GLB";
  if (cleanUrl.endsWith(".gltf")) return "GLTF";

  return null;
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

// Empty viewer message
function EmptyViewer() {
  return (
    <Html center>
      <div className="model-empty">
        <span>3D</span>
        <p>Your 3D model will appear here</p>
      </div>
    </Html>
  );
}

// OBJ model loader with optional MTL
function LoadedOBJ({ url, materialUrl, onLoad }) {
  const [object, setObject] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const loadModel = async () => {
      try {
        const objLoader = new OBJLoader();

        if (materialUrl) {
          const mtlLoader = new MTLLoader();
          const materials = await new Promise((resolve, reject) => {
            mtlLoader.load(
              materialUrl,
              (mtl) => {
                mtl.preload();
                resolve(mtl);
              },
              undefined,
              (err) => reject(err)
            );
          });
          objLoader.setMaterials(materials);
        }

        const loadedObject = await new Promise((resolve, reject) => {
          objLoader.load(
            url,
            (obj) => resolve(obj),
            undefined,
            (err) => reject(err)
          );
        });

        if (!cancelled) {
          setObject(loadedObject);
          if (onLoad) onLoad(loadedObject);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || "Failed to load OBJ model");
        }
      }
    };

    loadModel();

    return () => {
      cancelled = true;
    };
  }, [url, materialUrl, onLoad]);

  if (error) {
    return (
      <Html center>
        <div className="model-error">
          <h3>Unable to Load Model</h3>
          <p>{error}</p>
        </div>
      </Html>
    );
  }

  if (!object) {
    return <LoadingIndicator />;
  }

  return (
    <Center>
      <primitive object={object} />
    </Center>
  );
}

// GLB / GLTF model loader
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

// Error fallback
function ViewerError({ message, onRetry }) {
  return (
    <Html center>
      <div className="model-error">
        <h3>Unable to Load Model</h3>
        <p>{message || "Please check the model file and try again."}</p>
        <button onClick={onRetry}>Try Again</button>
      </div>
    </Html>
  );
}

// Main ModelViewer component
export default function ModelViewer({
  modelUrl,
  materialUrl,
  onLoad,
  onError,
  autoRotate = false,
}) {
  const [retryKey, setRetryKey] = useState(0);
  const [error, setError] = useState(null);

  const format = getModelFormat(modelUrl);

  // Reset error when model URL changes
  useEffect(() => {
    setError(null);
    setRetryKey((previous) => previous + 1);
  }, [modelUrl, materialUrl]);

  const handleRetry = () => {
    setError(null);
    setRetryKey((previous) => previous + 1);
  };

  const handleError = (err) => {
    const message =
      err?.message || "An unexpected error occurred while loading the model.";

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
          <p>Generate or select a model to preview it here.</p>
        </div>
      </div>
    );
  }

  if (!format) {
    return (
      <div className="model-viewer-container">
        <div className="model-error-state">
          <h3>Unsupported File Format</h3>
          <p>Please provide an OBJ, GLB, or GLTF model.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="model-viewer-container">
      <div className="model-viewer-header">
        <span>3D MODEL PREVIEW</span>
        <span className="model-format">{format}</span>
      </div>

      <div className="model-canvas">
        {error ? (
          <div className="model-error-state">
            <h3>Unable to Load Model</h3>
            <p>{error}</p>
            <button onClick={handleRetry}>Retry Loading</button>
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
                fallback={
                  <ViewerError
                    message="The model could not be displayed."
                    onRetry={handleRetry}
                  />
                }
                onError={handleError}
              >
                {format === "OBJ" && (
                  <LoadedOBJ
                    url={modelUrl}
                    materialUrl={materialUrl}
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

            <gridHelper args={[10, 10, "#555555", "#333333"]} />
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
"filePath">
E:\Infotact project\polygen-3d-asset-pipeline\PolyGen\frontend\public\src\components\ModelViewer.jsx