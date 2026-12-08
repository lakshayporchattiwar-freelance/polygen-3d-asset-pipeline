import React, { useState, useEffect, useCallback } from "react";
import apiClient from "./services/apiClient";
import ModelViewer from "./components/ModelViewer";
import PromptPanel from "./components/PromptPanel";
import ModelPreviewPanel from "./components/ModelPreviewPanel";
import ModelHistoryPanel from "./components/ModelHistoryPanel";
import "./App.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export default function App() {
  const [modelUrl, setModelUrl] = useState(null);
  const [modelName, setModelName] = useState("Generated Model");
  const [fileSize, setFileSize] = useState("Not available");
  const [dimensions, setDimensions] = useState("Not available");
  const [polygonCount, setPolygonCount] = useState("Not available");
  const [downloadFileName, setDownloadFileName] = useState("polygen-model.glb");
  const [history, setHistory] = useState([]);
  const [selectedModelId, setSelectedModelId] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState("");
  const [jobStatus, setJobStatus] = useState(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem("polygen-history");
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch {
        setHistory([]);
      }
    }
  }, []);

  const saveHistory = useCallback((newHistory) => {
    setHistory(newHistory);
    try {
      localStorage.setItem("polygen-history", JSON.stringify(newHistory));
    } catch {
      // localStorage may be unavailable in some environments
    }
  }, []);

  const handleGenerate = useCallback(async (payload) => {
    setIsGenerating(true);
    setGenerationError("");
    setJobStatus({ status: "queued", progress: 0, stage: "Queued" });

    try {
      const response = await apiClient.post("/api/v1/generations", {
        prompt: payload.prompt,
        quality: payload.quality,
      });

      const jobId = response.data.job_id;
      setJobStatus((prev) => ({ ...prev, jobId, status: "queued", progress: 0 }));

      pollJobStatus(jobId, payload.prompt);
    } catch (err) {
      console.error("Generation failed:", err);
      setGenerationError(err.response?.data?.error?.message || "Failed to start generation. Please check your connection.");
      setIsGenerating(false);
      setJobStatus(null);
    }
  }, []);

  const pollJobStatus = useCallback(async (jobId, prompt) => {
    try {
      const response = await apiClient.get(`/api/v1/generations/${jobId}`);
      const job = response.data;

      setJobStatus({
        jobId,
        status: job.status,
        progress: job.progress,
        stage: job.stage_message,
        result: job.result,
      });

      if (job.status === "completed" && job.result) {
        const downloadUrl = `${API_BASE}${job.result.download_url}`;
        setModelUrl(downloadUrl);
        setModelName(`Generated: ${prompt.substring(0, 40)}${prompt.length > 40 ? "..." : ""}`);
        setFileSize(`${(job.result.file_size_bytes / 1024).toFixed(1)} KB`);
        setPolygonCount(job.result.polygon_count || "Unknown");
        setDimensions("N/A");
        setDownloadFileName(`polygen-${jobId}.glb`);

        const newModel = {
          id: jobId,
          name: `Generated Model`,
          prompt,
          format: "GLB",
          fileSize: `${(job.result.file_size_bytes / 1024).toFixed(1)} KB`,
          polygonCount: job.result.polygon_count,
          createdAt: new Date().toLocaleString(),
          downloadUrl,
        };
        saveHistory([newModel, ...history]);

        setIsGenerating(false);
        setJobStatus((prev) => ({ ...prev, status: "completed" }));
      } else if (job.status === "failed") {
        setGenerationError(job.error?.message || "Generation failed");
        setIsGenerating(false);
        setJobStatus((prev) => ({ ...prev, status: "failed" }));
      } else {
        setTimeout(() => pollJobStatus(jobId, prompt), 1000);
      }
    } catch (err) {
      console.error("Polling failed:", err);
      setGenerationError("Failed to check generation status. Please try again.");
      setIsGenerating(false);
      setJobStatus(null);
    }
  }, [history, saveHistory]);

  const handleSelectModel = useCallback((model) => {
    if (model && model.downloadUrl) {
      setSelectedModelId(model.id);
      setModelUrl(model.downloadUrl);
      setModelName(model.name);
      setFileSize(model.fileSize);
      setPolygonCount(model.polygonCount);
      setDownloadFileName(`polygen-${model.id}.glb`);
    }
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>PolyGen</h1>
        <p>Transforming Natural Language into Production-Ready 3D Assets</p>
      </header>
      <main className="app-main">
        <div className="app-sidebar">
          <PromptPanel
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
          />
          {generationError && (
            <div style={styles.errorBanner}>
              {generationError}
            </div>
          )}
          {jobStatus && (
            <div style={styles.statusPanel}>
              <div style={styles.statusLabel}>
                {jobStatus.stage} {jobStatus.progress > 0 && `(${jobStatus.progress}%)`}
              </div>
              <div style={styles.progressBar}>
                <div
                  style={{
                    ...styles.progressFill,
                    width: `${Math.min(jobStatus.progress, 100)}%`,
                  }}
                />
              </div>
            </div>
          )}
          <ModelHistoryPanel
            models={history}
            selectedModelId={selectedModelId}
            onSelectModel={handleSelectModel}
          />
        </div>
        <div className="app-viewer">
          <ModelPreviewPanel
            modelUrl={modelUrl}
            modelName={modelName}
            format="GLB"
            fileSize={fileSize}
            dimensions={dimensions}
            polygonCount={polygonCount}
            downloadFileName={downloadFileName}
            disabled={!modelUrl}
          />
        </div>
      </main>
    </div>
  );
}

const styles = {
  errorBanner: {
    margin: "16px 0",
    padding: "12px",
    border: "1px solid #fca5a5",
    borderRadius: "8px",
    background: "#7f1d1d",
    color: "#fca5a5",
    fontSize: "13px",
  },
  statusPanel: {
    margin: "16px 0",
    padding: "12px",
    border: "1px solid #3b4960",
    borderRadius: "8px",
    background: "#0b1220",
  },
  statusLabel: {
    fontSize: "12px",
    color: "#aab6c8",
    marginBottom: "8px",
  },
  progressBar: {
    height: "6px",
    background: "#1e293b",
    borderRadius: "3px",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    background: "#6366f1",
    borderRadius: "3px",
    transition: "width 0.3s ease",
  },
};
