
import React, {
  lazy,
  Suspense,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";

import Hero from "../components/Hero";
import PromptPanel from "../components/PromptPanel";
import StatusStepper from "../components/StatusStepper";
import InspectorCard from "../components/InspectorCard";
import DownloadButton from "../components/DownloadButton";
import RecentAssetsPanel from "../components/RecentAssetsPanel";

// Load the heavy Three.js viewer only when this component is rendered.
const ModelViewer = lazy(() => import("../components/ModelViewer"));

import { computeModelMetrics } from "../utils/modelMetrics";

import { useGeneration } from "../hooks/useGeneration";
import { useRecentAssets } from "../hooks/useRecentAssets";

import { getDownloadUrl } from "../api/client";

import "./StudioPage.css";

const SAMPLE_MODEL_URL = "/models/sample/polygon-reduced-test.glb";

const emptyModelMeta = {
  dimensions: null,
  triangleCount: null,
  vertexCount: null,
  meshCount: null,
  materialCount: null,
  textureCount: null,
  hasTexture: false,
  hasVertexColors: false,
  vertexColorMeshCount: 0,
  polygonLevel: "Unknown",
  meshLevel: "Unknown",
  materialLevel: "Unknown",
  textureLevel: "Unknown",
  optimizationStatus: "Unknown",
  recommendations: [],
};

// Export a Three.js object to a real GLB Blob.
// Load GLTFExporter only when an export is requested.
async function exportModelBlob(object) {
  if (!object) {
    throw new Error("No model available for export.");
  }

  const { GLTFExporter } = await import(
    "three/addons/exporters/GLTFExporter.js"
  );

  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();

    exporter.parse(
      object,
      (result) => {
        try {
          const blob = new Blob([result], {
            type: "model/gltf-binary",
          });

          resolve(blob);
        } catch (error) {
          reject(error);
        }
      },
      (error) => reject(error),
      {
        binary: true,
        onlyVisible: true,
        embedImages: true,
      }
    );
  });
}

function formatFileSize(bytes) {
  if (bytes === null || bytes === undefined) {
    return "Calculating...";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function calculateReduction(before, after) {
  if (!before || before <= 0) return 0;

  return Number(
    (((before - after) / before) * 100).toFixed(2)
  );
}

function ViewerLoadingFallback({
  message = "Loading 3D viewer...",
}) {
  return (
    <div
      className="viewer-loading-fallback"
      role="status"
      aria-live="polite"
      style={{
        minHeight: "280px",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "12px",
      }}
    >
      <div className="model-spinner" />
      <p>{message}</p>
    </div>
  );
}

export default function StudioPage() {
  const {
    status,
    progress,
    stageMessage,
    jobId,
    result,
    error,
    submit,
    demoEnabled,
    demoMode,
  } = useGeneration();

  // One shared Recent Assets state for Studio and its panel.
  const {
    assets,
    addAsset,
    updateThumbnail,
  } = useRecentAssets();

  const pendingThumbnailRef = useRef(null);

  // Defer the heavy 3D viewer until its panel approaches the viewport.
  const viewerPanelRef = useRef(null);
  const [shouldMountViewer, setShouldMountViewer] = useState(false);

  useEffect(() => {
    if (shouldMountViewer) return;

    const panel = viewerPanelRef.current;

    if (!panel) return;

    // Fallback for browsers without IntersectionObserver.
    if (typeof IntersectionObserver === "undefined") {
      setShouldMountViewer(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMountViewer(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: "300px 0px",
        threshold: 0,
      }
    );

    observer.observe(panel);

    return () => observer.disconnect();
  }, [shouldMountViewer]);

  const [currentPrompt, setCurrentPrompt] = useState("");

  // Demo completed mode uses the existing sample GLB.
  // Other demo states must not display a sample as a generated model.
  const isCompletedDemo =
    demoEnabled && demoMode === "completed";

  const isNonCompletedDemo =
    demoEnabled && demoMode !== "completed";

  const modelUrl = isNonCompletedDemo
    ? ""
    : result?.viewer_url || SAMPLE_MODEL_URL;

  const [materialUrl] = useState(null);

  // Original model remains unchanged.
  const [modelObject, setModelObject] = useState(null);

  // Persist a small canvas snapshot only for a real completed backend asset.
  // Keep it pending if the asset-registration effect has not run yet.
  const handleModelThumbnail = useCallback((thumbnail) => {
    if (
      !thumbnail ||
      !jobId ||
      status !== "completed" ||
      !result?.asset_id ||
      result?.demo ||
      demoMode
    ) {
      return;
    }

    pendingThumbnailRef.current = { jobId, thumbnail };

    if (assets.some((asset) => asset.jobId === jobId)) {
      updateThumbnail(jobId, thumbnail);
      pendingThumbnailRef.current = null;
    }
  }, [jobId, status, result, demoMode, assets, updateThumbnail]);

  // Apply a thumbnail that arrived just before the asset was registered.
  useEffect(() => {
    const pending = pendingThumbnailRef.current;

    if (
      pending &&
      pending.jobId === jobId &&
      status === "completed" &&
      result?.asset_id &&
      !result?.demo &&
      !demoMode &&
      assets.some((asset) => asset.jobId === jobId)
    ) {
      updateThumbnail(jobId, pending.thumbnail);
      pendingThumbnailRef.current = null;
    }
  }, [assets, jobId, status, result, demoMode, updateThumbnail]);

  // Duplicate vertex optimization.
  const [optimizationResult, setOptimizationResult] = useState(null);
  const [optimizationError, setOptimizationError] = useState("");
  const [isOptimizing, setIsOptimizing] = useState(false);

  // Polygon reduction.
  const [polygonResult, setPolygonResult] = useState(null);
  const [polygonError, setPolygonError] = useState("");
  const [isPolygonReducing, setIsPolygonReducing] = useState(false);
  const [reductionAmount, setReductionAmount] = useState(25);

  // Actual exported GLB file-size comparison.
  const [sizeComparison, setSizeComparison] = useState(null);
  const [isCalculatingSizes, setIsCalculatingSizes] = useState(false);
  const [sizeError, setSizeError] = useState("");

  const [modelMeta, setModelMeta] = useState(emptyModelMeta);

  const handleGenerate = useCallback(
    (payload) => {
      setCurrentPrompt(payload.prompt || "");
      submit(payload.prompt, payload.quality);
    },
    [submit]
  );

  // Clear stale model data whenever the displayed model URL changes.
  useEffect(() => {
    setModelObject(null);
    setModelMeta(emptyModelMeta);

    setOptimizationResult(null);
    setOptimizationError("");
    setIsOptimizing(false);

    setPolygonResult(null);
    setPolygonError("");
    setIsPolygonReducing(false);

    setSizeComparison(null);
    setSizeError("");
    setIsCalculatingSizes(false);
  }, [modelUrl]);

  // Register the actual completed backend generation.
  // Demo models are never registered as real generated assets.
  useEffect(() => {
    if (
      status !== "completed" ||
      !jobId ||
      !result?.asset_id ||
      result?.demo ||
      demoMode
    ) {
      return;
    }

    const promptText =
      result.prompt || currentPrompt || "Generated 3D model";

    addAsset({
      jobId: jobId,
      assetId: result.asset_id,

      title:
        promptText.length > 45
          ? `${promptText.slice(0, 45)}...`
          : promptText,

      prompt: promptText,

      createdAt:
        result.completed_at ||
        new Date().toISOString(),

      format: result.file_format || "GLB",

      fileSizeBytes: result.file_size_bytes ?? null,
      polygonCount: result.polygon_count ?? null,
      vertexCount: result.vertex_count ?? null,

      thumbnail: null,

      hasTexture: result.has_texture ?? false,

      previewAvailable: Boolean(
        result.viewer_url || result.download_url
      ),
    });
  }, [status, jobId, result, addAsset, demoMode, currentPrompt]);

  // Preview a previously generated asset in Studio.
  const handlePreviewAsset = useCallback((asset) => {
    if (!asset?.jobId) return;

    window.location.assign(
      `/studio?jobId=${encodeURIComponent(asset.jobId)}`
    );
  }, []);

  // Handle model loading and calculate its original metrics.
  const handleModelLoad = useCallback((object) => {
    if (!object) return;

    setModelObject(object);

    setOptimizationResult(null);
    setOptimizationError("");

    setPolygonResult(null);
    setPolygonError("");

    setSizeComparison(null);
    setSizeError("");

    const metrics = computeModelMetrics(object);

    setModelMeta({
      dimensions: [
        metrics.dimensions.x,
        metrics.dimensions.y,
        metrics.dimensions.z,
      ],

      triangleCount: metrics.triangleCount,
      vertexCount: metrics.vertexCount,
      meshCount: metrics.meshCount,
      materialCount: metrics.materialCount,
      textureCount: metrics.textureCount,
      hasTexture: metrics.hasTexture,

      hasVertexColors: metrics.hasVertexColors,
      vertexColorMeshCount: metrics.vertexColorMeshCount,

      polygonLevel: metrics.polygonLevel,
      meshLevel: metrics.meshLevel,
      materialLevel: metrics.materialLevel,
      textureLevel: metrics.textureLevel,
      optimizationStatus: metrics.optimizationStatus,
      recommendations: metrics.recommendations,
    });
  }, []);

  // Duplicate vertex optimization — loaded only when requested.
  const handleOptimizeGeometry = useCallback(async () => {
    if (!modelObject || isOptimizing) return;

    try {
      setIsOptimizing(true);
      setOptimizationError("");

      const { optimizeModelGeometry } = await import(
        "../utils/geometryOptimizer"
      );

      const result = optimizeModelGeometry(modelObject);

      setOptimizationResult(result);
    } catch (err) {
      console.error("Geometry optimization failed:", err);

      setOptimizationError(
        err?.message || "Unable to optimize this model."
      );

      setOptimizationResult(null);
    } finally {
      setIsOptimizing(false);
    }
  }, [modelObject, isOptimizing]);

  // Polygon reduction — loaded only when requested.
  const handlePolygonReduction = useCallback(async () => {
    if (!modelObject || isPolygonReducing) return;

    try {
      setIsPolygonReducing(true);
      setPolygonError("");
      setPolygonResult(null);

      const { reduceModelPolygons } = await import(
        "../utils/polygonReducer"
      );

      const result = await reduceModelPolygons(
        modelObject,
        reductionAmount / 100
      );

      setPolygonResult(result);

    } catch (err) {
      console.error("Polygon reduction failed:", err);

      setPolygonError(
        err?.message || "Unable to reduce model polygons."
      );

      setPolygonResult(null);
    } finally {
      setIsPolygonReducing(false);
    }
  }, [modelObject, isPolygonReducing, reductionAmount]);

  // Measure actual original and optimized GLB file sizes.
  useEffect(() => {
    const optimizedObject =
      polygonResult?.simplifiedObject ||
      optimizationResult?.optimizedObject;

    if (!modelObject || !optimizedObject) {
      setSizeComparison(null);
      setSizeError("");
      setIsCalculatingSizes(false);
      return;
    }

    let cancelled = false;

    async function compareExportedSizes() {
      try {
        setIsCalculatingSizes(true);
        setSizeError("");
        setSizeComparison(null);

        const [originalBlob, optimizedBlob] = await Promise.all([
          exportModelBlob(modelObject),
          exportModelBlob(optimizedObject),
        ]);

        if (cancelled) return;

        const originalBytes = originalBlob.size;
        const optimizedBytes = optimizedBlob.size;
        const savedBytes = originalBytes - optimizedBytes;

        setSizeComparison({
          originalBytes,
          optimizedBytes,
          savedBytes,
          reductionPercent: calculateReduction(
            originalBytes,
            optimizedBytes
          ),
        });
      } catch (err) {
        if (cancelled) return;

        console.error("File-size comparison failed:", err);

        setSizeError(
          err?.message || "Unable to calculate exported file sizes."
        );
      } finally {
        if (!cancelled) {
          setIsCalculatingSizes(false);
        }
      }
    }

    compareExportedSizes();

    return () => {
      cancelled = true;
    };
  }, [modelObject, optimizationResult, polygonResult]);

  const isGenerating =
    status === "submitting" ||
    status === "queued" ||
    status === "processing" ||
    status === "optimizing";

  const hasModel = Boolean(modelUrl);

  const normalizedModelUrl = modelUrl || "";

  const displayedFormat =
    normalizedModelUrl.toLowerCase().includes(".obj")
      ? "OBJ"
      : normalizedModelUrl.toLowerCase().includes(".gltf")
        ? "GLTF"
        : "GLB";

  // Preserve the original two-decimal percentage calculation.
  const vertexReduction =
    optimizationResult && optimizationResult.before.vertices > 0
      ? Number(
          (
            ((optimizationResult.before.vertices -
              optimizationResult.after.vertices) /
              optimizationResult.before.vertices) *
            100
          ).toFixed(2)
        )
      : 0;

  const hasOptimizedModel = Boolean(
    polygonResult?.simplifiedObject ||
    optimizationResult?.optimizedObject
  );

  const modelToDownload =
    polygonResult?.simplifiedObject ||
    optimizationResult?.optimizedObject ||
    modelObject;

  const backendDownloadUrl =
    !demoEnabled && status === "completed" && jobId
      ? result?.download_url || getDownloadUrl(jobId)
      : null;

  const downloadFileUrl = hasOptimizedModel
    ? null
    : backendDownloadUrl;

  const downloadModelObject = hasOptimizedModel
    ? modelToDownload
    : backendDownloadUrl
      ? null
      : modelToDownload;

  const shortJobId = jobId?.slice(0, 8) || "model";

  const downloadFileName = hasOptimizedModel
    ? polygonResult?.simplifiedObject
      ? `polygen-polygon-reduced-${shortJobId}.glb`
      : `polygen-optimized-${shortJobId}.glb`
    : `polygen-${shortJobId}.glb`;

  const viewerStatus = isCompletedDemo
    ? "DEMO MODEL"
    : hasModel
      ? "Model Loaded"
      : "Waiting for Model";

  const inspectorStatus = isCompletedDemo
    ? "DEMO MODEL"
    : demoEnabled
      ? demoMode?.toUpperCase() || "DEMO"
      : status === "idle"
        ? "Sample Model"
        : status;

  return (
    <div className="studio-page">
      <Hero />

      {demoEnabled && (
        <p className="phase3-demo-notice" role="status">
          Development demo mode: {demoMode}. Sample states are not real generation results.
        </p>
      )}

      <div className="studio-workspace">
        {/* Prompt section */}
        <div className="glass-panel prompt-panel">
          <PromptPanel
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
            demoEnabled={demoEnabled}
          />
        </div>

        {/* 3D viewer section */}
        <div
          className="glass-panel viewer-panel"
          ref={viewerPanelRef}
        >
          <div className="viewer-header">
            <span>3D Viewer</span>

            <span className="viewer-status-indicator">
              {viewerStatus}
            </span>
          </div>

          <div className="viewer-canvas">
            {shouldMountViewer ? (
              <Suspense fallback={<ViewerLoadingFallback />}>
                <ModelViewer
                  modelUrl={modelUrl}
                  materialUrl={materialUrl}
                  jobId={jobId}
                  isDemo={isCompletedDemo}
                  onLoad={handleModelLoad}
                  captureThumbnail={
                    status === "completed" &&
                    Boolean(result?.asset_id) &&
                    !result?.demo &&
                    !demoMode
                  }
                  onThumbnail={handleModelThumbnail}
                  autoRotate={false}
                  showGrid={true}
                />
              </Suspense>
            ) : (
              <ViewerLoadingFallback
                message="3D viewer will load as you approach this panel."
              />
            )}
          </div>
        </div>

        {/* Model information and optimization */}
        <div className="glass-panel info-panel">
          <InspectorCard
            title={
              result?.name ||
              currentPrompt ||
              assets.find((asset) => asset.jobId === jobId)?.title ||
              "Model Information"
            }
            status={inspectorStatus}
            format={
              result?.file_format
                ? result.file_format.toUpperCase()
                : displayedFormat
            }
            fileSize={
              isCompletedDemo
                ? null
                : result?.file_size_bytes ??
                  assets.find((asset) => asset.jobId === jobId)?.fileSizeBytes ??
                  null
            }
            dimensions={modelMeta.dimensions}
            triangleCount={modelMeta.triangleCount}
            vertexCount={modelMeta.vertexCount}
            meshCount={modelMeta.meshCount}
            materialCount={modelMeta.materialCount}
            textureCount={modelMeta.textureCount}
            hasTexture={modelMeta.hasTexture}
            hasVertexColors={modelMeta.hasVertexColors}
            generationDate={
              isCompletedDemo
                ? null
                : result?.completed_at || null
            }
            polygonLevel={modelMeta.polygonLevel}
            meshLevel={modelMeta.meshLevel}
            materialLevel={modelMeta.materialLevel}
            textureLevel={modelMeta.textureLevel}
            optimizationStatus={modelMeta.optimizationStatus}
            recommendations={modelMeta.recommendations}
            isEmpty={!hasModel}
            isError={status === "failed"}
            errorMessage={error?.message}
          />

          {/* Duplicate vertex optimization */}
          <div
            style={{
              marginTop: "18px",
              padding: "16px",
              border: "1px solid #E8E7F0",
              borderRadius: "14px",
              background: "rgba(255,255,255,0.65)",
            }}
          >
            <h3 style={{ margin: "0 0 8px", fontSize: "16px" }}>
              Geometry Optimization
            </h3>

            <p
              style={{
                margin: "0 0 14px",
                fontSize: "13px",
                color: "#66667A",
              }}
            >
              Merge duplicate vertices while preserving the original model.
            </p>

            <button
              type="button"
              onClick={handleOptimizeGeometry}
              disabled={!modelObject || isOptimizing}
              style={{
                width: "100%",
                padding: "11px 16px",
                border: "none",
                borderRadius: "9px",
                background:
                  !modelObject || isOptimizing
                    ? "#B9B4CC"
                    : "#7654E8",
                color: "#FFFFFF",
                fontWeight: 600,
                cursor:
                  !modelObject || isOptimizing
                    ? "not-allowed"
                    : "pointer",
              }}
            >
              {isOptimizing ? "Optimizing..." : "Optimize Geometry"}
            </button>

            {optimizationError && (
              <p role="alert" style={{ color: "#D14343", fontSize: "13px" }}>
                {optimizationError}
              </p>
            )}

            {optimizationResult && (
              <div style={{ marginTop: "16px", fontSize: "13px" }}>
                <h4>Vertex Optimization Results</h4>

                <p>
                  Original vertices:{" "}
                  {optimizationResult.before.vertices.toLocaleString()}
                </p>

                <p>
                  Optimized vertices:{" "}
                  {optimizationResult.after.vertices.toLocaleString()}
                </p>

                <p>
                  Original triangles:{" "}
                  {optimizationResult.before.triangles.toLocaleString()}
                </p>

                <p>
                  Optimized triangles:{" "}
                  {optimizationResult.after.triangles.toLocaleString()}
                </p>

                <p>Vertex reduction: {vertexReduction}%</p>
              </div>
            )}
          </div>

          {/* Polygon reduction */}
          <div
            style={{
              marginTop: "16px",
              padding: "16px",
              border: "1px solid #E8E7F0",
              borderRadius: "14px",
              background: "rgba(255,255,255,0.65)",
            }}
          >
            <h3 style={{ margin: "0 0 8px", fontSize: "16px" }}>
              Polygon Reduction
            </h3>

            <p
              style={{
                margin: "0 0 14px",
                fontSize: "13px",
                color: "#66667A",
              }}
            >
              Reduce mesh complexity using the Three.js simplification algorithm.
            </p>

            <div style={{ marginBottom: "12px" }}>
              <label
                htmlFor="polygon-reduction"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "8px",
                  fontSize: "13px",
                  fontWeight: 600,
                }}
              >
                <span>Target vertex reduction</span>
                <span>{reductionAmount}%</span>
              </label>

              <input
                id="polygon-reduction"
                type="range"
                min="10"
                max="70"
                step="5"
                value={reductionAmount}
                onChange={(event) => {
                  setReductionAmount(Number(event.target.value));
                  setPolygonResult(null);
                  setPolygonError("");
                }}
                disabled={!modelObject || isPolygonReducing}
                style={{
                  width: "100%",
                  accentColor: "#7654E8",
                }}
              />
            </div>

            <button
              type="button"
              onClick={handlePolygonReduction}
              disabled={!modelObject || isPolygonReducing}
              style={{
                width: "100%",
                padding: "11px 16px",
                border: "none",
                borderRadius: "9px",
                background:
                  !modelObject || isPolygonReducing
                    ? "#B9B4CC"
                    : "#7654E8",
                color: "#FFFFFF",
                fontWeight: 600,
                cursor:
                  !modelObject || isPolygonReducing
                    ? "not-allowed"
                    : "pointer",
              }}
            >
              {isPolygonReducing
                ? "Reducing Polygons..."
                : "Apply Polygon Reduction"}
            </button>

            {polygonError && (
              <p
                role="alert"
                style={{
                  color: "#D14343",
                  fontSize: "13px",
                  marginTop: "12px",
                }}
              >
                {polygonError}
              </p>
            )}

            {polygonResult && (
              <div style={{ marginTop: "16px", fontSize: "13px" }}>
                <h4 style={{ margin: "0 0 10px" }}>
                  Polygon Reduction Results
                </h4>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "10px",
                  }}
                >
                  <div>
                    <strong>Original</strong>
                    <p>
                      Vertices:{" "}
                      {polygonResult.before.vertices.toLocaleString()}
                    </p>
                    <p>
                      Triangles:{" "}
                      {polygonResult.before.triangles.toLocaleString()}
                    </p>
                  </div>

                  <div>
                    <strong>Reduced</strong>
                    <p>
                      Vertices:{" "}
                      {polygonResult.after.vertices.toLocaleString()}
                    </p>
                    <p>
                      Triangles:{" "}
                      {polygonResult.after.triangles.toLocaleString()}
                    </p>
                  </div>
                </div>

                <p>
                  Vertices saved:{" "}
                  {polygonResult.verticesSaved.toLocaleString()}
                </p>

                <p>
                  Triangles saved:{" "}
                  {polygonResult.trianglesSaved.toLocaleString()}
                </p>

                <p>
                  Actual triangle reduction:{" "}
                  {polygonResult.triangleReduction}%
                </p>

                <p style={{ color: "#66667A", marginTop: "12px" }}>
                  The simplified copy is selected for GLB export.
                  Your original model remains unchanged.
                </p>
              </div>
            )}
          </div>

          {/* Actual GLB file-size comparison */}
          {(optimizationResult || polygonResult) && (
            <div
              style={{
                marginTop: "16px",
                padding: "16px",
                border: "1px solid #DCD5F7",
                borderRadius: "14px",
                background: "rgba(247,245,255,0.8)",
              }}
            >
              <h3 style={{ margin: "0 0 8px", fontSize: "16px" }}>
                Export Size Comparison
              </h3>

              <p
                style={{
                  margin: "0 0 14px",
                  fontSize: "13px",
                  color: "#66667A",
                }}
              >
                Comparison based on actual GLB exports of the original
                and optimized models.
              </p>

              {isCalculatingSizes && (
                <p style={{ fontSize: "13px", color: "#7654E8" }}>
                  Calculating exported GLB file sizes...
                </p>
              )}

              {sizeError && (
                <p role="alert" style={{ color: "#D14343", fontSize: "13px" }}>
                  {sizeError}
                </p>
              )}

              {sizeComparison && (
                <div style={{ fontSize: "13px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "12px",
                      marginBottom: "10px",
                    }}
                  >
                    <span>Original GLB size</span>
                    <strong>
                      {formatFileSize(sizeComparison.originalBytes)}
                    </strong>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "12px",
                      marginBottom: "10px",
                    }}
                  >
                    <span>Optimized GLB size</span>
                    <strong>
                      {formatFileSize(sizeComparison.optimizedBytes)}
                    </strong>
                  </div>

                  <div
                    style={{
                      height: "1px",
                      background: "#DDD8ED",
                      margin: "12px 0",
                    }}
                  />

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "12px",
                      marginBottom: "8px",
                    }}
                  >
                    <span>
                      {sizeComparison.savedBytes >= 0
                        ? "File size saved"
                        : "File size increased"}
                    </span>

                    <strong
                      style={{
                        color:
                          sizeComparison.savedBytes >= 0
                            ? "#15966D"
                            : "#D14343",
                      }}
                    >
                      {formatFileSize(
                        Math.abs(sizeComparison.savedBytes)
                      )}
                    </strong>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <span>Size reduction</span>
                    <strong
                      style={{
                        color:
                          sizeComparison.reductionPercent >= 0
                            ? "#15966D"
                            : "#D14343",
                      }}
                    >
                      {sizeComparison.reductionPercent}%
                    </strong>
                  </div>
                </div>
              )}

              <p
                style={{
                  margin: "14px 0 0",
                  fontSize: "11px",
                  color: "#77758A",
                }}
              >
                The original model is preserved. The selected optimized
                copy is used for GLB download.
              </p>
            </div>
          )}

          <DownloadButton
            modelObject={downloadModelObject}
            fileUrl={downloadFileUrl}
            fileName={downloadFileName}
            disabled={!downloadFileUrl && !downloadModelObject}
          />
        </div>
      </div>

      {/* Generation progress */}
      <div className="stepper-area">
        <StatusStepper
          status={status === "idle" ? null : status}
          progress={progress}
          stageMessage={stageMessage}
          error={error}
        />
      </div>

      {/* Recent generated assets */}
      <div className="recent-assets-area">
        <RecentAssetsPanel
          assets={assets}
          onPreview={handlePreviewAsset}
        />
      </div>
    </div>
  );
}
