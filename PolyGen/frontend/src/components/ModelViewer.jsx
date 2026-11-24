import React, { Suspense, useEffect, useState, useRef, useCallback } from "react";

import { Canvas, useLoader, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF, useProgress, Environment, Grid } from "@react-three/drei";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { MTLLoader } from "three/examples/jsm/loaders/MTLLoader.js";
import * as THREE from "three";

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

// Auto-fit camera to model bounding box
function AutoFit({ object, controlsRef }) {
  const { camera } = useThree();

  useEffect(() => {
    if (!object) return;

    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    const maxDim = Math.max(size.x, size.y, size.z);
    const fov = camera.fov * (Math.PI / 180);
    const cameraDistance = (maxDim / 2) / Math.tan(fov / 2) * 1.5;

    camera.position.set(
      center.x + cameraDistance * 0.6,
      center.y + cameraDistance * 0.4,
      center.z + cameraDistance * 0.6
    );
    camera.lookAt(center);
    camera.updateProjectionMatrix();

    if (controlsRef?.current) {
      controlsRef.current.target.copy(center);
      controlsRef.current.update();
    }
  }, [object, camera, controlsRef]);

  return null;
}

// Loading indicator
function LoadingIndicator() {
  const { progress } = useProgress();
  return (
    <div className="viewer-loading-overlay">
      <div className="model-spinner"></div>
      <p>Loading model... {Math.round(progress)}%</p>
    </div>
  );
}

// Empty viewer
function EmptyViewer() {
  return (
    <div className="viewer-empty">
      <div className="empty-icon">3D</div>
      <p>Your 3D model will appear here</p>
      <p className="empty-hint">Generate a model to get started</p>
    </div>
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
            mtlLoader.load(materialUrl, (mtl) => {
              mtl.preload();
              resolve(mtl);
            }, undefined, (err) => reject(err));
          });
          objLoader.setMaterials(materials);
        }

        const loadedObject = await new Promise((resolve, reject) => {
          objLoader.load(url, (obj) => resolve(obj), undefined, (err) => reject(err));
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
    return () => { cancelled = true; };
  }, [url, materialUrl, onLoad]);

  if (error) {
    return (
      <div className="viewer-error">
        <h3>Unable to Load Model</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (!object) return null;

  return (
    <>
      <AutoFit object={object} controlsRef={null} />
      <group>
        <primitive object={object} />
      </group>
    </>
  );
}

// GLB / GLTF model loader
function LoadedGLTF({ url, onLoad }) {
  const { scene } = useGLTF(url);

  useEffect(() => {
    if (scene && onLoad) onLoad(scene);
  }, [scene, onLoad]);

  return (
    <group>
      <primitive object={scene} />
    </group>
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
  const controlsRef = useRef(null);
  const [retryKey, setRetryKey] = useState(0);
  const [error, setError] = useState(null);
  const [showGrid, setShowGrid] = useState(true);
  const [showAxes, setShowAxes] = useState(false);
  const [isAutoRotate, setIsAutoRotate] = useState(autoRotate);
  const [isWireframe, setIsWireframe] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef(null);

  const format = getModelFormat(modelUrl);

  useEffect(() => {
    setError(null);
    setRetryKey((prev) => prev + 1);
  }, [modelUrl, materialUrl]);

  const handleRetry = useCallback(() => {
    setError(null);
    setRetryKey((prev) => prev + 1);
  }, []);

  const handleError = useCallback((err) => {
    const message = err?.message || "An unexpected error occurred while loading the model.";
    setError(message);
    if (onError) onError(err);
  }, [onError]);

  const handleReset = useCallback(() => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  }, []);

  const handleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  const toggleGrid = useCallback(() => setShowGrid((p) => !p), []);
  const toggleAxes = useCallback(() => setShowAxes((p) => !p), []);
  const toggleAutoRotate = useCallback(() => setIsAutoRotate((p) => !p), []);
  const toggleWireframe = useCallback(() => setIsWireframe((p) => !p), []);

  if (!modelUrl) {
    return (
      <div className="model-viewer-container" ref={containerRef}>
        <div className="model-viewer-header">
          <span>3D VIEWER</span>
        </div>
        <div className="model-canvas">
          <EmptyViewer />
        </div>
      </div>
    );
  }

  if (!format) {
    return (
      <div className="model-viewer-container" ref={containerRef}>
        <div className="model-viewer-header">
          <span>3D VIEWER</span>
        </div>
        <div className="model-canvas">
          <div className="viewer-error">
            <h3>Unsupported File Format</h3>
            <p>Please provide an OBJ, GLB, or GLTF model.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="model-viewer-container" ref={containerRef}>
      <div className="model-viewer-header">
        <span>3D VIEWER</span>
        <span className="model-format">{format}</span>
      </div>

      <div className="model-canvas">
        {error ? (
          <div className="viewer-error">
            <h3>Unable to Load Model</h3>
            <p>{error}</p>
            <button onClick={handleRetry} className="viewer-retry-btn">Retry Loading</button>
          </div>
        ) : (
          <Canvas
            key={retryKey}
            camera={{ position: [4, 3, 5], fov: 45 }}
            shadows
            dpr={[1, 2]}
            frameloop={isAutoRotate ? "always" : "demand"}
            gl={{ antialias: true, alpha: false }}
          >
            <color attach="background" args={["#f0f0f8"]} />

            <ambientLight intensity={1.2} />
            <directionalLight position={[5, 5, 5]} intensity={2} castShadow />
            <directionalLight position={[-5, 3, -5]} intensity={1} />

            <Suspense fallback={<LoadingIndicator />}>
              <ModelErrorBoundary
                key={retryKey}
                fallback={
                  <div className="viewer-error">
                    <h3>Unable to Load Model</h3>
                    <p>The model could not be displayed.</p>
                    <button onClick={handleRetry} className="viewer-retry-btn">Retry Loading</button>
                  </div>
                }
                onError={handleError}
              >
                {format === "OBJ" && (
                  <LoadedOBJ url={modelUrl} materialUrl={materialUrl} onLoad={onLoad} />
                )}
                {(format === "GLB" || format === "GLTF") && (
                  <LoadedGLTF url={modelUrl} onLoad={onLoad} />
                )}
                {/* Environment disabled for debugging */}
                {showGrid && <Grid args={[10, 10]} cellColor="#cccccc" sectionColor="#999999" />}
              </ModelErrorBoundary>
            </Suspense>

            <OrbitControls
              ref={controlsRef}
              makeDefault
              enableDamping
              dampingFactor={0.08}
              minDistance={0.5}
              maxDistance={50}
              autoRotate={isAutoRotate}
              autoRotateSpeed={2}
            />
          </Canvas>
        )}
      </div>

      {/* Viewer Controls */}
      <div className="viewer-controls" role="toolbar" aria-label="Viewer controls">
        <button className="viewer-ctrl-btn" onClick={handleReset} aria-label="Reset camera" title="Reset camera">
          ↺
        </button>
        <button className={`viewer-ctrl-btn ${showGrid ? "active" : ""}`} onClick={toggleGrid} aria-label="Toggle grid" title="Toggle grid" aria-pressed={showGrid}>
          #
        </button>
        <button className={`viewer-ctrl-btn ${showAxes ? "active" : ""}`} onClick={toggleAxes} aria-label="Toggle axes" title="Toggle axes" aria-pressed={showAxes}>
          ✚
        </button>
        <button className={`viewer-ctrl-btn ${isAutoRotate ? "active" : ""}`} onClick={toggleAutoRotate} aria-label="Toggle auto-rotate" title="Auto-rotate" aria-pressed={isAutoRotate}>
          ⟳
        </button>
        <button className={`viewer-ctrl-btn ${isWireframe ? "active" : ""}`} onClick={toggleWireframe} aria-label="Toggle wireframe" title="Wireframe" aria-pressed={isWireframe}>
          ◇
        </button>
        <button className="viewer-ctrl-btn" onClick={handleFullscreen} aria-label="Fullscreen" title="Fullscreen">
          {isFullscreen ? "✕" : " ( ) "}
        </button>
      </div>

      <div className="model-viewer-footer">
        <span>Drag to rotate</span>
        <span>Scroll to zoom</span>
        <span>Right-click to pan</span>
      </div>
    </div>
  );
}
