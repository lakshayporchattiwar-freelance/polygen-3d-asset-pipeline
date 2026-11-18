
import React, {
  Suspense,
  useEffect,
  useState,
  Component,
} from "react";

import { Canvas } from "@react-three/fiber";

import {
  Center,
  Environment,
  Html,
  OrbitControls,
  useGLTF,
  useProgress,
} from "@react-three/drei";

import ModelErrorState from "./ModelErrorState";

// Catches errors while loading or rendering a 3D model.
class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    this.props.onError?.(error);
  }

  render() {
    if (this.state.hasError) {
      return null;
    }

    return this.props.children;
  }
}

// Loads the GLB/GLTF model.
function LoadedModel({ url, onLoad }) {
  const { scene } = useGLTF(url);

  useEffect(() => {
    onLoad?.();
  }, [onLoad, url]);

  return (
    <Center>
      <primitive object={scene} />
    </Center>
  );
}

// Displays loading progress.
function LoadingIndicator() {
  const { progress } = useProgress();

  return (
    <Html center>
      <div style={styles.message}>
        <span>Loading model… {Math.round(progress)}%</span>
      </div>
    </Html>
  );
}

// Displays an empty preview.
function EmptyViewer() {
  return (
    <Html center>
      <div style={styles.message}>
        <strong>No 3D model loaded</strong>
        <span>
          Provide a GLB or GLTF URL to preview your asset.
        </span>
      </div>
    </Html>
  );
}

// Main 3D Viewer.
export default function ModelViewer({
  modelUrl = "",
  height = "480px",
  onLoad,
  onRetry,
}) {
  const url = modelUrl.trim();

  const validUrl = /\.(glb|gltf)(\?.*)?$/i.test(url);

  const [modelError, setModelError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  // Reset error when a new model URL is supplied.
  useEffect(() => {
    setModelError(false);
  }, [url]);

  // Retry loading the model.
  const handleRetry = () => {
    setModelError(false);

    if (url) {
      useGLTF.clear(url);
    }

    setRetryKey((previous) => previous + 1);

    onRetry?.();
  };

  return (
    <section
      style={{ ...styles.wrapper, height }}
      aria-label="3D model viewer"
    >
      <header style={styles.toolbar}>
        <span>
          <i style={styles.dot} /> 3D PREVIEW
        </span>

        <span style={styles.format}>
          {validUrl ? "GLB / GLTF" : "AWAITING MODEL"}
        </span>
      </header>

      {modelError ? (
        <div style={styles.errorContainer}>
          <ModelErrorState
            title="Unable to Load 3D Model"
            message="The model could not be loaded. Please check the model file and try again."
            onRetry={handleRetry}
          />
        </div>
      ) : (
        <Canvas
          camera={{ position: [3, 2, 4], fov: 45 }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
          style={styles.canvas}
        >
          <color attach="background" args={["#0b1220"]} />

          <ambientLight intensity={0.8} />

          <directionalLight
            position={[5, 8, 5]}
            intensity={1.8}
          />

          <directionalLight
            position={[-4, 2, -3]}
            intensity={0.7}
          />

          {validUrl ? (
            <ModelErrorBoundary
              key={`${url}-${retryKey}`}
              onError={() => setModelError(true)}
            >
              <Suspense fallback={<LoadingIndicator />}>
                <LoadedModel
                  url={url}
                  onLoad={onLoad}
                />

                <Environment preset="studio" />
              </Suspense>
            </ModelErrorBoundary>
          ) : (
            <EmptyViewer />
          )}

          <OrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.08}
            minDistance={1.5}
            maxDistance={12}
          />
        </Canvas>
      )}

      <footer style={styles.hints}>
        <span>Drag to rotate</span>
        <span>Scroll to zoom</span>
        <span>Right-drag to pan</span>
      </footer>
    </section>
  );
}

const styles = {
  wrapper: {
    position: "relative",
    width: "100%",
    minHeight: 320,
    overflow: "hidden",
    border: "1px solid #293449",
    borderRadius: 16,
    background: "#0b1220",
    fontFamily: "Inter, system-ui, sans-serif",
  },

  toolbar: {
    position: "absolute",
    zIndex: 2,
    top: 14,
    left: 16,
    right: 16,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    color: "#cbd5e1",
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: "1.2px",
    pointerEvents: "none",
  },

  dot: {
    display: "inline-block",
    width: 7,
    height: 7,
    marginRight: 8,
    borderRadius: "50%",
    background: "#818cf8",
  },

  format: {
    padding: "6px 9px",
    border: "1px solid #35435a",
    borderRadius: 7,
    background: "#172235",
    color: "#aab6c8",
    fontSize: 9,
  },

  canvas: {
    width: "100%",
    height: "100%",
    display: "block",
  },

  message: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 9,
    maxWidth: 260,
    padding: 20,
    border: "1px solid #35435a",
    borderRadius: 12,
    background: "#111827",
    color: "#cbd5e1",
    textAlign: "center",
    fontSize: 12,
    lineHeight: 1.5,
  },

  errorContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: "100%",
    padding: 20,
    boxSizing: "border-box",
  },

  hints: {
    position: "absolute",
    right: 14,
    bottom: 12,
    left: 14,
    display: "flex",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: "8px 16px",
    color: "#8492a8",
    fontSize: 10,
    pointerEvents: "none",
  },
};
