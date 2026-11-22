
import React, {
  Suspense,
  useEffect,
  useState,
} from "react";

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

import ModelErrorBoundary from "./ModelErrorBoundary";
import ModelErrorState from "./ModelErrorState";

// Identify the model format from its URL.
const getModelFormat = (url) => {
  const cleanUrl = url.split(/[?#]/)[0].toLowerCase();

  if (cleanUrl.endsWith(".obj")) return "OBJ";
  if (cleanUrl.endsWith(".glb")) return "GLB";
  if (cleanUrl.endsWith(".gltf")) return "GLTF";

  return null;
};

// Load OBJ models.
const LoadedOBJ = ({ url, onLoad }) => {
  const object = useLoader(OBJLoader, url);

  useEffect(() => {
    onLoad?.();
  }, [url, onLoad]);

  return (
    <Center>
      <primitive object={object} />
    </Center>
  );
};

// Load GLB and GLTF models.
const LoadedGLTF = ({ url, onLoad }) => {
  const { scene } = useGLTF(url);

  useEffect(() => {
    onLoad?.();
  }, [url, onLoad]);

  return (
    <Center>
      <primitive object={scene} />
    </Center>
  );
};

// Loading indicator.
const LoadingIndicator = () => {
  const { progress } = useProgress();

  return (
    <Html center>
      <div style={styles.loading}>
        <div className="model-viewer-spinner" />
        <p>Loading 3D Model...</p>
        <strong>{Math.round(progress)}%</strong>
      </div>
    </Html>
  );
};

// Empty preview screen.
const EmptyViewer = () => (
  <Html center>
    <div style={styles.empty}>
      <div style={{ fontSize: "38px" }}>◇</div>
      <h3>No Model Available</h3>
      <p>Generate a 3D asset or provide an OBJ, GLB or GLTF URL.</p>
    </div>
  </Html>
);

// Main viewer component.
const ModelViewer = ({
  modelUrl = "",
  height = "480px",
  onLoad,
  onRetry,
}) => {
  const url = modelUrl.trim();
  const format = getModelFormat(url);

  const [modelError, setModelError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    setModelError(false);
    setRetryKey((previous) => previous + 1);
  }, [url]);

  const handleRetry = () => {
    setModelError(false);

    if (format === "GLB" || format === "GLTF") {
      useGLTF.clear(url);
    }

    if (format === "OBJ") {
      useLoader.clear(OBJLoader, url);
    }

    setRetryKey((previous) => previous + 1);
    onRetry?.();
  };

  const isSupported = Boolean(format);

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <div>
          <span style={styles.statusDot} />
          <strong>3D MODEL PREVIEW</strong>
        </div>

        <span style={styles.format}>
          {format || "AWAITING MODEL"}
        </span>
      </div>

      {modelError ? (
        <div style={{ height, ...styles.errorContainer }}>
          <ModelErrorState
            title="Model Loading Failed"
            message="Unable to load this 3D model. Check the file URL and try again."
            onRetry={handleRetry}
          />
        </div>
      ) : (
        <div style={{ height, ...styles.canvas }}>
          <Canvas
            camera={{
              position: [4, 3, 5],
              fov: 45,
            }}
            gl={{ antialias: true }}
          >
            <color attach="background" args={["#0b1220"]} />

            <ambientLight intensity={1.2} />

            <directionalLight
              position={[5, 5, 5]}
              intensity={2}
            />

            <directionalLight
              position={[-5, 3, -5]}
              intensity={0.8}
            />

            {isSupported ? (
              <ModelErrorBoundary
                key={`${url}-${retryKey}`}
                onError={() => setModelError(true)}
                fallback={null}
              >
                <Suspense fallback={<LoadingIndicator />}>
                  {format === "OBJ" ? (
                    <LoadedOBJ
                      url={url}
                      onLoad={onLoad}
                    />
                  ) : (
                    <LoadedGLTF
                      url={url}
                      onLoad={onLoad}
                    />
                  )}

                  <Environment preset="studio" />
                </Suspense>
              </ModelErrorBoundary>
            ) : (
              <EmptyViewer />
            )}

            <OrbitControls
              enableDamping
              enableZoom
              enableRotate
              enablePan
              minDistance={1.5}
              maxDistance={15}
            />
          </Canvas>
        </div>
      )}

      <div style={styles.footer}>
        <span>Drag to rotate</span>
        <span>Scroll to zoom</span>
        <span>Right-click to pan</span>
      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    width: "100%",
    overflow: "hidden",
    border: "1px solid #263449",
    borderRadius: "12px",
    background: "#111c2e",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "14px 18px",
    color: "#f8fafc",
    fontSize: "13px",
  },

  statusDot: {
    display: "inline-block",
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: "#22c55e",
    marginRight: "9px",
  },

  format: {
    padding: "5px 9px",
    borderRadius: "5px",
    background: "#1e3a5f",
    color: "#93c5fd",
    fontSize: "11px",
  },

  canvas: {
    width: "100%",
    background: "#0b1220",
  },

  footer: {
    display: "flex",
    justifyContent: "space-around",
    flexWrap: "wrap",
    gap: "8px",
    padding: "12px",
    color: "#94a3b8",
    fontSize: "11px",
  },

  loading: {
    textAlign: "center",
    color: "white",
    background: "#172438",
    padding: "18px",
    borderRadius: "10px",
    minWidth: "150px",
  },

  empty: {
    textAlign: "center",
    color: "#cbd5e1",
    background: "#172438",
    padding: "22px",
    borderRadius: "10px",
    maxWidth: "270px",
  },

  errorContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#0b1220",
  },
};

export default ModelViewer;
