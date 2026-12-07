import React, { Suspense, useEffect, useState, useRef, useCallback } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF, Grid, GizmoHelper, GizmoViewport } from "@react-three/drei";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { MTLLoader } from "three/examples/jsm/loaders/MTLLoader.js";
import * as THREE from "three";
import { computeModelMetrics } from "../utils/modelMetrics";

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
function AutoFit({ object, controlsRef, onMetrics }) {
  const { camera, gl } = useThree();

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

    // Compute metrics
    if (onMetrics) {
      const metrics = computeModelMetrics(object);
      onMetrics(metrics);
    }
  }, [object, camera, controlsRef, onMetrics]);

  return null;
}

// Loading indicator
function LoadingIndicator() {
  return (
    <div className="viewer-loading-overlay">
      <div className="model-spinner"></div>
      <p>Loading model...</p>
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
      <AutoFit object={object} controlsRef={null} onMetrics={null} />
      <primitive object={object} />
    </>
  );
}

// GLB / GLTF model loader
function LoadedGLTF({ url, onLoad, onMetrics }) {
  const { scene } = useGLTF(url);

  useEffect(() => {
    if (scene && onLoad) onLoad(scene);
    if (scene && onMetrics) {
      const metrics = computeModelMetrics(scene);
      onMetrics(metrics);
    }
  }, [scene, onLoad, onMetrics]);

  return <primitive object={scene} />;
}

// Main ModelViewer component
export default function ModelViewer({
  modelUrl,
  materialUrl,
  onLoad,
  onError,
  onMetrics,
  autoRotate = false,
}) {
  const controlsRef = useRef(null);
  const [retryKey, setRetryKey] = useState(0);
  const [error, setError] = useState(null);
  const [showGrid, setShowGrid] = useState(true);
  const [isAutoRotate, setIsAutoRotate] = useState(autoRotate);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [touchActive, setTouchActive] = useState(false);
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

  const handleFit = useCallback(() => {
    // Re-trigger auto-fit by changing retryKey
    setRetryKey((prev) => prev + 1);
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
  const toggleAutoRotate = useCallback(() => setIsAutoRotate((p) => !p), []);

  // WebGL support check
  const [webglSupported, setWebglSupported] = useState(true);
  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!gl) setWebglSupported(false);
    } catch (e) {
      setWebglSupported(false);
    }
  }, []);

  if (!webglSupported) {
    return (
      <div className="model-viewer-container" ref={containerRef}>
        <div className="model-viewer-header">
          <span>3D VIEWER</span>
        </div>
        <div className="model-canvas">
          <div className="viewer-error">
            <h3>WebGL Not Available</h3>
            <p>Your browser or device does not support WebGL. Please try a different browser.</p>
          </div>
        </div>
      </div>
    );
  }

  if (!modelUrl) {
    return (
      <div className="model-viewer-container" ref={containerRef}>
        <div className="model-viewer-header">
          <span>3D VIEWER</span>
        </div>
        <div className="model-canvas">
          <div className="viewer-empty">
            <div className="empty-icon">3D</div>
            <p>Your 3D model will appear here</p>
            <p className="empty-hint">Generate a model to get started</p>
          </div>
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

      <div className="model-canvas" style={{ touchAction: touchActive ? "none" : "pan-y" }}>
        {touchActive && (
          <div className="touch-overlay">
            <button onClick={() => setTouchActive(false)} className="touch-done-btn">Done</button>
          </div>
        )}
        {!touchActive && (
          <div className="touch-prompt" onClick={() => setTouchActive(true)}>
            Tap to interact
          </div>
        )}
        {error ? (
          <div className="viewer-error">
            <h3>Unable to Load Model</h3>
            <p>{error}</p>
            <button onClick={handleRetry} className="viewer-retry-btn">Retry Loading</button>
          </div>
        ) : (
          <Canvas
            key={retryKey}
            camera={{ position: [4, 3, 5], fov: 40 }}
            dpr={[1, 2]}
            frameloop={isAutoRotate ? "always" : "demand"}
            gl={{ antialias: true, alpha: false }}
          >
            <color attach="background" args={["#e8e8fc"]} />

            <ambientLight intensity={1.2} />
            <directionalLight position={[5, 5, 5]} intensity={2} castShadow />
            <directionalLight position={[-5, 3, -5]} intensity={1} />

            <Suspense fallback={<div style={{ color: "#666", padding: "1rem" }}>Loading...</div>}>
              {format === "OBJ" && (
                <LoadedOBJ url={modelUrl} materialUrl={materialUrl} onLoad={onLoad} onMetrics={onMetrics} />
              )}
              {(format === "GLB" || format === "GLTF") && (
                <LoadedGLTF url={modelUrl} onLoad={onLoad} onMetrics={onMetrics} />
              )}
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
            {showGrid && <Grid args={[10, 10]} cellColor="#cccccc" sectionColor="#999999" />}
            <GizmoHelper alignment="bottom-left" margin={[60, 60]}>
              <GizmoViewport labelColor="white" axisColors={["#ff3653", "#8adb00", "#2c8fff"]} />
            </GizmoHelper>
          </Canvas>
        )}
      </div>

      {/* Viewer Controls */}
      <div className="viewer-controls" role="toolbar" aria-label="Viewer controls">
        <button className="viewer-ctrl-btn" onClick={handleFit} aria-label="Fit to view" title="Fit to view">
          ⤢
        </button>
        <button className={`viewer-ctrl-btn ${showGrid ? "active" : ""}`} onClick={toggleGrid} aria-label="Toggle grid" title="Toggle grid" aria-pressed={showGrid}>
          #
        </button>
        <button className="viewer-ctrl-btn" onClick={handleReset} aria-label="Reset camera" title="Reset camera">
          ↺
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