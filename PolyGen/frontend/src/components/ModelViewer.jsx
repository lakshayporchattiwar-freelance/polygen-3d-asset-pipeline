
import React, {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { Canvas, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  useGLTF,
  Grid,
  GizmoHelper,
  GizmoViewport,
  Html,
} from "@react-three/drei";

import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { MTLLoader } from "three/examples/jsm/loaders/MTLLoader.js";
import * as THREE from "three";

import { computeModelMetrics } from "../utils/modelMetrics";
import "./ModelViewer.css";

// Detect the model format from its URL.
const getModelFormat = (url) => {
  if (!url) return null;

  const cleanUrl = url.split("?")[0].split("#")[0].toLowerCase();

  // The backend serves generated GLB files through a /download endpoint.
  if (cleanUrl.endsWith("/download")) return "GLB";

  if (cleanUrl.endsWith(".obj")) return "OBJ";
  if (cleanUrl.endsWith(".glb")) return "GLB";
  if (cleanUrl.endsWith(".gltf")) return "GLTF";

  return null;
};

// Automatically center and fit the loaded model in the camera.
function AutoFit({ object, controlsRef, fitVersion, onMetrics }) {
  const { camera } = useThree();

  useEffect(() => {
    if (!object) return;

    const box = new THREE.Box3().setFromObject(object);

    if (box.isEmpty()) return;

    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const sphere = box.getBoundingSphere(new THREE.Sphere());

    const radius = Math.max(sphere.radius, 0.1);
    const fov = THREE.MathUtils.degToRad(camera.fov || 40);

    const distance = (radius / Math.sin(fov / 2)) * 1.35;

    // Use a diagonal viewing angle so the model's depth is visible.
    const direction = new THREE.Vector3(1, 0.7, 1).normalize();

    camera.position.copy(center).addScaledVector(direction, distance);
    camera.near = Math.max(distance / 100, 0.01);
    camera.far = Math.max(distance * 100, 1000);
    camera.lookAt(center);
    camera.updateProjectionMatrix();

    if (controlsRef?.current) {
      controlsRef.current.target.copy(center);
      controlsRef.current.update();
    }

    if (onMetrics) {
      onMetrics(computeModelMetrics(object));
    }
  }, [object, camera, controlsRef, fitVersion, onMetrics]);

  return null;
}

// Loading indicator displayed while a model is being loaded.
function LoadingIndicator() {
  return (
    <Html center>
      <div className="viewer-loading-overlay">
        <div className="model-spinner" />
        <p>Loading 3D model...</p>
      </div>
    </Html>
  );
}

// Empty viewer displayed when there is no model URL.
function EmptyViewer() {
  return (
    <div className="viewer-empty">
      <div className="empty-icon">3D</div>
      <p>Your 3D model will appear here</p>
      <p className="empty-hint">Generate or upload a model to get started</p>
    </div>
  );
}

// Load OBJ files and their optional MTL materials.
function LoadedOBJ({
  url,
  materialUrl,
  onLoad,
  onError,
  controlsRef,
  fitVersion,
  onMetrics,
}) {
  const [object, setObject] = useState(null);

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
              (loadedMaterials) => {
                loadedMaterials.preload();
                resolve(loadedMaterials);
              },
              undefined,
              reject
            );
          });

          objLoader.setMaterials(materials);
        }

        const loadedObject = await new Promise((resolve, reject) => {
          objLoader.load(
            url,
            resolve,
            undefined,
            reject
          );
        });

        if (cancelled) return;

        setObject(loadedObject);

        if (onLoad) {
          onLoad(loadedObject);
        }
      } catch (error) {
        if (!cancelled && onError) {
          onError(error);
        }
      }
    };

    setObject(null);
    loadModel();

    return () => {
      cancelled = true;
    };
  }, [url, materialUrl, onLoad, onError]);

  if (!object) return <LoadingIndicator />;

  return (
    <>
      <AutoFit
        object={object}
        controlsRef={controlsRef}
        fitVersion={fitVersion}
        onMetrics={onMetrics}
      />
      <primitive object={object} />
    </>
  );
}

// Load GLB and GLTF files.
function LoadedGLTF({
  url,
  onLoad,
  controlsRef,
  fitVersion,
  onMetrics,
}) {
  const { scene } = useGLTF(url);

  useEffect(() => {
    if (scene && onLoad) {
      onLoad(scene);
    }
  }, [scene, onLoad]);

  return (
    <>
      <AutoFit
        object={scene}
        controlsRef={controlsRef}
        fitVersion={fitVersion}
        onMetrics={onMetrics}
      />
      <primitive object={scene} />
    </>
  );
}

// Main 3D viewer.
export default function ModelViewer({
  modelUrl = "",
  materialUrl = null,
  onLoad,
  onError,
  onMetrics,
  autoRotate = false,
  showGrid: initialShowGrid = true,
}) {
  const containerRef = useRef(null);
  const controlsRef = useRef(null);

  const [retryKey, setRetryKey] = useState(0);
  const [fitVersion, setFitVersion] = useState(0);
  const [error, setError] = useState(null);
  const [showGrid, setShowGrid] = useState(initialShowGrid);
  const [isAutoRotate, setIsAutoRotate] = useState(autoRotate);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);

  const format = getModelFormat(modelUrl);

  useEffect(() => {
    setShowGrid(initialShowGrid);
  }, [initialShowGrid]);

  useEffect(() => {
    setIsAutoRotate(autoRotate);
  }, [autoRotate]);

  useEffect(() => {
    setError(null);
    setRetryKey((previous) => previous + 1);
  }, [modelUrl, materialUrl]);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const context =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");

      setWebglSupported(Boolean(context));
    } catch {
      setWebglSupported(false);
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange
      );
    };
  }, []);

  const handleError = useCallback(
    (loadError) => {
      setError(
        loadError?.message ||
          "An unexpected error occurred while loading the model."
      );

      if (onError) {
        onError(loadError);
      }
    },
    [onError]
  );

  const handleRetry = useCallback(() => {
    setError(null);
    setRetryKey((previous) => previous + 1);
  }, []);

  const handleFit = useCallback(() => {
    setFitVersion((previous) => previous + 1);
  }, []);

  const handleReset = useCallback(() => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    } else {
      handleFit();
    }
  }, [handleFit]);

  const handleFullscreen = useCallback(async () => {
    const container = containerRef.current;

    if (!container) return;

    try {
      if (!document.fullscreenElement) {
        await container.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch (fullscreenError) {
      console.error("Fullscreen could not be changed:", fullscreenError);
    }
  }, []);

  const toggleGrid = useCallback(() => {
    setShowGrid((previous) => !previous);
  }, []);

  const toggleAutoRotate = useCallback(() => {
    setIsAutoRotate((previous) => !previous);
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
            <p>
              Your browser or device does not support WebGL.
              Please try another browser or enable hardware acceleration.
            </p>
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
          <span className="model-format">READY</span>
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
          <span className="model-format">UNSUPPORTED</span>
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
            <button
              type="button"
              onClick={handleRetry}
              className="viewer-retry-btn"
            >
              Retry Loading
            </button>
          </div>
        ) : (
          <Canvas
            key={retryKey}
            camera={{ position: [4, 3, 5], fov: 40, near: 0.01, far: 1000 }}
            dpr={[1, 2]}
            gl={{ antialias: true, alpha: false }}
          >
            <color attach="background" args={["#f0effa"]} />

            <ambientLight intensity={1.4} />
            <directionalLight
              position={[5, 8, 5]}
              intensity={2}
              castShadow
            />
            <directionalLight position={[-5, 3, -5]} intensity={0.8} />

            <Suspense fallback={<LoadingIndicator />}>
              {format === "OBJ" && (
                <LoadedOBJ
                  url={modelUrl}
                  materialUrl={materialUrl}
                  onLoad={onLoad}
                  onError={handleError}
                  controlsRef={controlsRef}
                  fitVersion={fitVersion}
                  onMetrics={onMetrics}
                />
              )}

              {(format === "GLB" || format === "GLTF") && (
                <LoadedGLTF
                  url={modelUrl}
                  onLoad={onLoad}
                  controlsRef={controlsRef}
                  fitVersion={fitVersion}
                  onMetrics={onMetrics}
                />
              )}
            </Suspense>

            <OrbitControls
              ref={controlsRef}
              makeDefault
              enableDamping
              dampingFactor={0.08}
              minDistance={0.1}
              maxDistance={1000}
              autoRotate={isAutoRotate}
              autoRotateSpeed={2}
            />

            {showGrid && (
              <Grid
                args={[10, 10]}
                cellSize={0.5}
                cellThickness={0.6}
                cellColor="#c9c7d9"
                sectionSize={2}
                sectionThickness={1}
                sectionColor="#aaa5c7"
                fadeDistance={40}
                fadeStrength={1}
                infiniteGrid
              />
            )}

            <GizmoHelper alignment="bottom-left" margin={[55, 55]}>
              <GizmoViewport
                labelColor="white"
                axisColors={["#ff3653", "#8adb00", "#2c8fff"]}
              />
            </GizmoHelper>
          </Canvas>
        )}
      </div>

      <div className="viewer-controls" role="toolbar" aria-label="Viewer controls">
        <button
          type="button"
          className="viewer-ctrl-btn"
          onClick={handleFit}
          aria-label="Fit model to view"
          title="Fit model to view"
        >
          ⛶
        </button>

        <button
          type="button"
          className={`viewer-ctrl-btn ${showGrid ? "active" : ""}`}
          onClick={toggleGrid}
          aria-label="Toggle grid"
          aria-pressed={showGrid}
          title="Toggle grid"
        >
          #
        </button>

        <button
          type="button"
          className={`viewer-ctrl-btn ${isAutoRotate ? "active" : ""}`}
          onClick={toggleAutoRotate}
          aria-label="Toggle auto rotate"
          aria-pressed={isAutoRotate}
          title="Toggle auto rotate"
        >
          ↻
        </button>

        <button
          type="button"
          className="viewer-ctrl-btn"
          onClick={handleReset}
          aria-label="Reset camera"
          title="Reset camera"
        >
          ↺
        </button>

        <button
          type="button"
          className="viewer-ctrl-btn"
          onClick={handleFullscreen}
          aria-label="Toggle fullscreen"
          title="Toggle fullscreen"
        >
          {isFullscreen ? "×" : "□"}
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

