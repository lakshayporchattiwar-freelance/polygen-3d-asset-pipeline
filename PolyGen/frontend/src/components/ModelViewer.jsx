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
  Environment,
  Lightformer,
  PerformanceMonitor,
  useProgress,
} from "@react-three/drei";

import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { MTLLoader } from "three/examples/jsm/loaders/MTLLoader.js";

import * as THREE from "three";

import { computeModelMetrics } from "../utils/modelMetrics";
import { getGeneration } from "../api/client";

import "./ModelViewer.css";

// ---------------------------------------------------------
// Model format detection
// ---------------------------------------------------------

const getModelFormat = (url) => {
  if (!url) return null;

  const cleanUrl = url.split("?")[0].split("#")[0].toLowerCase();

  if (cleanUrl.endsWith("/download")) return "GLB";
  if (cleanUrl.endsWith(".obj")) return "OBJ";
  if (cleanUrl.endsWith(".glb")) return "GLB";
  if (cleanUrl.endsWith(".gltf")) return "GLTF";

  return null;
};

// ---------------------------------------------------------
// Loading indicator
// ---------------------------------------------------------

function LoadingIndicator() {
  const { progress, active, item, total } = useProgress();

  const hasKnownTotal = total > 0;
  const percentage = hasKnownTotal
    ? Math.min(100, Math.round(progress))
    : null;

  return (
    <Html center>
      <div
        className="viewer-loading-overlay"
        role="status"
        aria-live="polite"
      >
        <div className="model-spinner" />

        <p>
          {active ? "Loading 3D model..." : "Preparing 3D model..."}
        </p>

        {hasKnownTotal && (
          <>
            <div
              className="viewer-progress-track"
              role="progressbar"
              aria-valuenow={percentage}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="viewer-progress-fill"
                style={{ width: `${percentage}%` }}
              />
            </div>

            <span className="viewer-progress-label">
              {percentage}%
            </span>
          </>
        )}

        {!hasKnownTotal && item && (
          <span className="viewer-progress-label">
            Loading model resources...
          </span>
        )}
      </div>
    </Html>
  );
}

// ---------------------------------------------------------
// Empty viewer
// ---------------------------------------------------------

function EmptyViewer() {
  return (
    <Html center>
      <div className="viewer-empty">
        <div className="empty-icon" aria-hidden="true">
          <svg
            viewBox="0 0 64 64"
            width="58"
            height="58"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M32 5L55 18V46L32 59L9 46V18L32 5Z"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M9 18L32 32L55 18M32 32V59M20 11.8L43 25"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <p>Your 3D model will appear here</p>

        <p className="empty-hint">
          Generate or upload a model to get started
        </p>
      </div>
    </Html>
  );
}

// ---------------------------------------------------------
// Procedural studio platform
// ---------------------------------------------------------

function StudioPlatform({ radius = 1 }) {
  const platformRadius = THREE.MathUtils.clamp(
    radius * 1.8,
    1.5,
    12
  );

  return (
    <group position={[0, -0.035, 0]}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.025, 0]}
        receiveShadow
      >
        <circleGeometry args={[platformRadius, 96]} />

        <meshBasicMaterial
          color="#b9a9ef"
          transparent
          opacity={0.12}
          depthWrite={false}
        />
      </mesh>

      {[1, 0.78, 0.56].map((scale, index) => (
        <mesh
          key={index}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, index * 0.002, 0]}
        >
          <torusGeometry
            args={[
              platformRadius * scale,
              Math.max(platformRadius * 0.003, 0.008),
              8,
              96,
            ]}
          />

          <meshBasicMaterial
            color={index === 1 ? "#8d78e8" : "#8edbe1"}
            transparent
            opacity={index === 0 ? 0.32 : 0.48}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

// ---------------------------------------------------------
// Automatic camera fitting
// ---------------------------------------------------------

function AutoFit({
  object,
  controlsRef,
  fitVersion,
  onMetrics,
  onBounds,
}) {
  const { camera, invalidate } = useThree();

  useEffect(() => {
    if (!object) return;

    const box = new THREE.Box3().setFromObject(object);

    if (box.isEmpty()) return;

    const originalCenter = box.getCenter(new THREE.Vector3());

    // Center the model horizontally and place its base at Y = 0.
    object.position.x -= originalCenter.x;
    object.position.z -= originalCenter.z;
    object.position.y -= box.min.y;

    object.updateMatrixWorld(true);

    const fittedBox = new THREE.Box3().setFromObject(object);
    const center = fittedBox.getCenter(new THREE.Vector3());
    const sphere = fittedBox.getBoundingSphere(new THREE.Sphere());

    const radius = Math.max(sphere.radius, 0.05);

    const fov = THREE.MathUtils.degToRad(camera.fov || 40);

    const distance =
      (radius / Math.sin(fov / 2)) * 1.35;

    const direction = new THREE.Vector3(1, 1.1, 1).normalize();

    camera.position.copy(center).addScaledVector(
      direction,
      distance
    );

    camera.near = Math.max(radius / 1000, 0.001);
    camera.far = Math.max(radius * 100, 1000);

    camera.lookAt(center);
    camera.updateProjectionMatrix();

    if (controlsRef?.current) {
      const controls = controlsRef.current;

      controls.target.copy(center);

      controls.minDistance = Math.max(radius * 0.2, 0.02);
      controls.maxDistance = Math.max(radius * 30, 100);

      controls.update();
    }

    if (onBounds) {
      onBounds({
        radius,
        center: {
          x: center.x,
          y: center.y,
          z: center.z,
        },
      });
    }

    if (onMetrics) {
      onMetrics(computeModelMetrics(object));
    }

    invalidate();
  }, [
    object,
    camera,
    controlsRef,
    fitVersion,
    onMetrics,
    onBounds,
    invalidate,
  ]);

  return null;
}

// ---------------------------------------------------------
// Recent-assets thumbnail capture
// ---------------------------------------------------------

function ThumbnailCapture({ captureKey, onThumbnail }) {
  const { gl, invalidate } = useThree();

  useEffect(() => {
    if (!captureKey || !onThumbnail) return undefined;

    let cancelled = false;
    let frameOne = 0;
    let frameTwo = 0;

    invalidate();

    frameOne = requestAnimationFrame(() => {
      invalidate();

      frameTwo = requestAnimationFrame(() => {
        if (cancelled) return;

        const source = gl.domElement;
        if (!source || !source.width || !source.height) return;

        // Keep the thumbnail compact and preserve the viewer's aspect ratio.
        const scale = Math.min(1, 256 / Math.max(source.width, source.height));
        const width = Math.max(1, Math.round(source.width * scale));
        const height = Math.max(1, Math.round(source.height * scale));
        const thumbnailCanvas = document.createElement("canvas");

        thumbnailCanvas.width = width;
        thumbnailCanvas.height = height;

        const context = thumbnailCanvas.getContext("2d");
        if (!context) return;

        try {
          context.drawImage(source, 0, 0, width, height);
          thumbnailCanvas.toBlob((blob) => {
            if (cancelled || !blob) return;

            const reader = new FileReader();
            reader.onloadend = () => {
              if (!cancelled && typeof reader.result === "string") {
                onThumbnail(reader.result);
              }
            };
            reader.readAsDataURL(blob);
          }, "image/jpeg", 0.78);
        } catch (captureError) {
          console.warn("Could not capture model thumbnail:", captureError);
        }
      });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameOne);
      cancelAnimationFrame(frameTwo);
    };
  }, [captureKey, onThumbnail, gl, invalidate]);

  return null;
}

// ---------------------------------------------------------
// OBJ and MTL loading
// ---------------------------------------------------------

function LoadedOBJ({
  url,
  materialUrl,
  onLoad,
  onError,
  controlsRef,
  fitVersion,
  onMetrics,
  onBounds,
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

          if (cancelled) return;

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
        onBounds={onBounds}
      />

      <primitive object={object} />
    </>
  );
}

// ---------------------------------------------------------
// GLB and GLTF loading
// ---------------------------------------------------------

function LoadedGLTF({
  url,
  onLoad,
  controlsRef,
  fitVersion,
  onMetrics,
  onBounds,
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
        onBounds={onBounds}
      />

      <primitive object={scene} />
    </>
  );
}

// ---------------------------------------------------------
// GLTF error boundary
// ---------------------------------------------------------

class ModelLoadErrorBoundary extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error) {
    this.props.onError?.(error);
  }

  componentDidUpdate(previousProps) {
    if (previousProps.resetKey !== this.props.resetKey) {
      if (this.state.hasError) {
        this.setState({
          hasError: false,
        });
      }
    }
  }

  render() {
    if (this.state.hasError) {
      return null;
    }

    return this.props.children;
  }
}

// ---------------------------------------------------------
// Viewer toolbar button
// ---------------------------------------------------------

function ViewerButton({
  label,
  title,
  onClick,
  pressed,
  children,
}) {
  return (
    <button
      type="button"
      className={`viewer-ctrl-btn ${pressed ? "active" : ""}`}
      onClick={onClick}
      aria-label={label}
      title={title}
      aria-pressed={
        typeof pressed === "boolean" ? pressed : undefined
      }
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------
// Main viewer
// ---------------------------------------------------------

export default function ModelViewer({
  modelUrl = "",
  materialUrl = null,
  jobId = null,
  isDemo = false,
  onLoad,
  onError,
  onMetrics,
  captureThumbnail = false,
  onThumbnail,
  autoRotate = false,
  showGrid: initialShowGrid = true,
}) {
  const containerRef = useRef(null);
  const controlsRef = useRef(null);

  const refreshAttemptRef = useRef(null);
  const refreshControllerRef = useRef(null);

  const [retryKey, setRetryKey] = useState(0);
  const [fitVersion, setFitVersion] = useState(0);
  const [error, setError] = useState(null);

  const [resolvedModelUrl, setResolvedModelUrl] = useState(modelUrl);

  const [showGrid, setShowGrid] = useState(initialShowGrid);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenFallback, setFullscreenFallback] = useState(false);

  const [webglSupported, setWebglSupported] = useState(true);
  const [dpr, setDpr] = useState(1.5);
  const [modelBounds, setModelBounds] = useState(null);
  const [loadedModelVersion, setLoadedModelVersion] = useState(0);

  const handleLoadedModel = useCallback((object) => {
    if (!object) return;
    onLoad?.(object);
    setLoadedModelVersion((version) => version + 1);
  }, [onLoad]);

  const format = getModelFormat(resolvedModelUrl);
  const isEmpty = !modelUrl;

  // -------------------------------------------------------
  // Prop synchronization
  // -------------------------------------------------------

  useEffect(() => {
    setShowGrid(initialShowGrid);
  }, [initialShowGrid]);

  useEffect(() => {
    refreshControllerRef.current?.abort();
    refreshAttemptRef.current = null;

    setResolvedModelUrl(modelUrl);
    setError(null);
    setModelBounds(null);

    setRetryKey((previous) => previous + 1);

    return () => {
      refreshControllerRef.current?.abort();
    };
  }, [modelUrl, materialUrl, jobId]);

  // -------------------------------------------------------
  // WebGL availability
  // -------------------------------------------------------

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

  // -------------------------------------------------------
  // Fullscreen handling
  // -------------------------------------------------------

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setFullscreenFallback(false);
      }
    };

    document.addEventListener(
      "fullscreenchange",
      handleFullscreenChange
    );

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  // -------------------------------------------------------
  // Generation URL refresh
  // -------------------------------------------------------

  const refreshGenerationUrl = useCallback(
    async ({ force = false } = {}) => {
      if (!jobId || isDemo) return false;

      const attemptKey = `${jobId}:${modelUrl}`;

      if (
        !force &&
        refreshAttemptRef.current === attemptKey
      ) {
        return false;
      }

      refreshAttemptRef.current = attemptKey;

      refreshControllerRef.current?.abort();

      const controller = new AbortController();
      refreshControllerRef.current = controller;

      try {
        const response = await getGeneration(
          jobId,
          controller.signal
        );

        if (controller.signal.aborted || !response?.ok) {
          return false;
        }

        const freshUrl = response.data?.result?.viewer_url;

        if (
          typeof freshUrl !== "string" ||
          !freshUrl ||
          freshUrl === resolvedModelUrl
        ) {
          return false;
        }

        setResolvedModelUrl(freshUrl);
        setError(null);
        setModelBounds(null);
        setRetryKey((previous) => previous + 1);

        return true;
      } catch (refreshError) {
        if (!controller.signal.aborted) {
          console.error(
            "Could not refresh generation URL:",
            refreshError
          );
        }

        return false;
      }
    },
    [jobId, isDemo, modelUrl, resolvedModelUrl]
  );

  // -------------------------------------------------------
  // Error handling and retry
  // -------------------------------------------------------

  const handleError = useCallback(
    async (loadError) => {
      const refreshed = await refreshGenerationUrl();

      if (refreshed) return;

      const message =
        loadError?.message ||
        "An unexpected error occurred while loading the model.";

      setError(message);

      if (onError) {
        onError(loadError);
      }
    },
    [refreshGenerationUrl, onError]
  );

  const handleRetry = useCallback(async () => {
    setError(null);
    setModelBounds(null);

    const refreshed = await refreshGenerationUrl({
      force: true,
    });

    if (!refreshed) {
      setRetryKey((previous) => previous + 1);
    }
  }, [refreshGenerationUrl]);

  // -------------------------------------------------------
  // Camera controls
  // -------------------------------------------------------

  const handleFit = useCallback(() => {
    setFitVersion((previous) => previous + 1);
  }, []);

  const handleReset = useCallback(() => {
    setFitVersion((previous) => previous + 1);
  }, []);

  // -------------------------------------------------------
  // Grid control
  // -------------------------------------------------------

  const toggleGrid = useCallback(() => {
    setShowGrid((previous) => !previous);
  }, []);

  // -------------------------------------------------------
  // Fullscreen control
  // -------------------------------------------------------

  const handleFullscreen = useCallback(async () => {
    const container = containerRef.current;

    if (!container) return;

    try {
      if (fullscreenFallback) {
        setFullscreenFallback(false);
        return;
      }

      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }

      if (container.requestFullscreen) {
        await container.requestFullscreen();
      } else {
        setFullscreenFallback(true);
      }
    } catch (fullscreenError) {
      console.error(
        "Fullscreen could not be changed:",
        fullscreenError
      );

      setFullscreenFallback(true);
    }
  }, [fullscreenFallback]);

  // -------------------------------------------------------
  // Viewer status
  // -------------------------------------------------------

  const fullscreenActive =
    isFullscreen || fullscreenFallback;

  const viewerClassName = [
    "model-viewer-container",
    fullscreenActive ? "viewer-fullscreen-fallback" : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (!webglSupported) {
    return (
      <div
        className="model-viewer-container"
        ref={containerRef}
      >
        <div className="model-viewer-header">
          <span className="viewer-title">
            <span className="viewer-title-icon" aria-hidden="true">
              ◈
            </span>
            3D Viewer
          </span>

          {isDemo && (
            <span className="model-demo-badge">DEMO</span>
          )}
        </div>

        <div className="model-canvas">
          <div className="viewer-error" role="alert">
            <h3>WebGL Not Available</h3>

            <p>
              Your browser or device does not support WebGL.
              Try another browser or enable hardware acceleration.
            </p>

            <p>
              If you have a generated model, use its download
              option to access the GLB file.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (format === null && !isEmpty) {
    return (
      <div
        className="model-viewer-container"
        ref={containerRef}
      >
        <div className="model-viewer-header">
          <span className="viewer-title">
            <span className="viewer-title-icon" aria-hidden="true">
              ◈
            </span>
            3D Viewer
          </span>

          {isDemo && (
            <span className="model-demo-badge">DEMO</span>
          )}
        </div>

        <div className="model-canvas">
          <div className="viewer-error" role="alert">
            <h3>Unsupported File Format</h3>

            <p>
              Please provide an OBJ, GLB, or GLTF model.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={viewerClassName}
      ref={containerRef}
    >
      {/* Viewer label */}
      <div className="model-viewer-header">
        <span className="viewer-title">
          <span className="viewer-title-icon" aria-hidden="true">
            ◈
          </span>
          3D Viewer
        </span>

        {isDemo && (
          <span className="model-demo-badge">
            DEMO
          </span>
        )}

        {format && (
          <span className="model-format">
            {format}
          </span>
        )}
      </div>

      {/* Four-button toolbar */}
      <div
        className="viewer-controls"
        role="toolbar"
        aria-label="3D viewer controls"
      >
        <ViewerButton
          label="Fit model to view"
          title="Fit model to view"
          onClick={handleFit}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M9 9h6v6H9z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            />
          </svg>
        </ViewerButton>

        <ViewerButton
          label="Toggle grid"
          title="Toggle floor grid"
          onClick={toggleGrid}
          pressed={showGrid}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </ViewerButton>

        <ViewerButton
          label="Reset camera"
          title="Reset camera"
          onClick={handleReset}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M20 11a8 8 0 1 0 1 4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M20 4v7h-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </ViewerButton>

        <ViewerButton
          label={fullscreenActive ? "Exit fullscreen" : "Enter fullscreen"}
          title={fullscreenActive ? "Exit fullscreen" : "Fullscreen"}
          onClick={handleFullscreen}
          pressed={fullscreenActive}
        >
          {fullscreenActive ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </ViewerButton>
      </div>

      {/* Canvas */}
      <div className="model-canvas">
        {error ? (
          <div className="viewer-error" role="alert">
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
          <>
            <Canvas
              key={retryKey}
              frameloop="demand"
              camera={{
                position: [4, 3, 5],
                fov: 38,
                near: 0.01,
                far: 1000,
              }}
              dpr={dpr}
              gl={{
                antialias: true,
                alpha: true,
                powerPreference: "high-performance",
                preserveDrawingBuffer: true,
              }}
              onCreated={({ gl }) => {
                gl.setClearColor(0x000000, 0);
              }}
            >
              <PerformanceMonitor
                onDecline={() => setDpr(1)}
                onIncline={() => setDpr(1.5)}
                flipflops={3}
                onFallback={() => setDpr(1)}
              />

              {/* Procedural studio lighting */}
              <hemisphereLight
                skyColor="#ffffff"
                groundColor="#b8b3d0"
                intensity={0.8}
              />

              <ambientLight intensity={0.4} />

              {/* Single key directional light */}
              <directionalLight
                position={[5, 8, 5]}
                intensity={1.6}
              />

              {/* Procedural environment; no external HDR file */}
              <Environment resolution={128}>
                <Lightformer
                  form="rect"
                  intensity={2}
                  position={[0, 5, -5]}
                  scale={[8, 5, 1]}
                />

                <Lightformer
                  form="rect"
                  intensity={1.5}
                  position={[-5, 2, 1]}
                  rotation={[0, Math.PI / 2, 0]}
                  scale={[5, 5, 1]}
                />

                <Lightformer
                  form="rect"
                  intensity={1.5}
                  position={[5, 2, 1]}
                  rotation={[0, -Math.PI / 2, 0]}
                  scale={[5, 5, 1]}
                />
              </Environment>

              {/* Platform is visible in both empty and loaded states. */}
              <StudioPlatform
                radius={modelBounds?.radius || 1}
              />

              {showGrid && (
                <Grid
                  position={[0, -0.018, 0]}
                  args={[10, 10]}
                  cellSize={0.5}
                  cellThickness={0.5}
                  cellColor="#c9c7d9"
                  sectionSize={2}
                  sectionThickness={0.8}
                  sectionColor="#aaa5c7"
                  fadeDistance={30}
                  fadeStrength={1}
                  infiniteGrid
                />
              )}

              <Suspense fallback={<LoadingIndicator />}>
                {isEmpty ? (
                  <EmptyViewer />
                ) : (
                  <ModelLoadErrorBoundary
                    resetKey={retryKey}
                    onError={handleError}
                  >
                    {format === "OBJ" ? (
                      <LoadedOBJ
                        url={resolvedModelUrl}
                        materialUrl={materialUrl}
                        onLoad={handleLoadedModel}
                        onError={handleError}
                        controlsRef={controlsRef}
                        fitVersion={fitVersion}
                        onMetrics={onMetrics}
                        onBounds={setModelBounds}
                      />
                    ) : (
                      <LoadedGLTF
                        url={resolvedModelUrl}
                        onLoad={handleLoadedModel}
                        controlsRef={controlsRef}
                        fitVersion={fitVersion}
                        onMetrics={onMetrics}
                        onBounds={setModelBounds}
                      />
                    )}
                  </ModelLoadErrorBoundary>
                )}
              </Suspense>

              {captureThumbnail && !isDemo && jobId && loadedModelVersion > 0 && (
                <ThumbnailCapture
                  captureKey={`${jobId}:${resolvedModelUrl}:${loadedModelVersion}`}
                  onThumbnail={onThumbnail}
                />
              )}

              <OrbitControls
                ref={controlsRef}
                makeDefault
                enableDamping
                dampingFactor={0.08}
                enablePan
                enableZoom
                autoRotate={autoRotate}
                minDistance={0.1}
                maxDistance={1000}
                touches={{
                  ONE: THREE.TOUCH.ROTATE,
                  TWO: THREE.TOUCH.DOLLY_PAN,
                }}
              />

              <GizmoHelper
                alignment="bottom-left"
                margin={[55, 55]}
              >
                <GizmoViewport
                  labelColor="white"
                  axisColors={[
                    "#ff3653",
                    "#8adb00",
                    "#2c8fff",
                  ]}
                />
              </GizmoHelper>
            </Canvas>
          </>
        )}
      </div>

      {/* Interaction hints */}
      <div className="model-viewer-footer">
        <span>Drag to rotate</span>
        <span>Scroll to zoom</span>
        <span>Right-click to pan</span>
        <span className="viewer-touch-hint">
          Tap to interact
        </span>
      </div>
    </div>
  );
}
