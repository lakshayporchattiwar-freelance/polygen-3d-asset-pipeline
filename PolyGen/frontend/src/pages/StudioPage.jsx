import * as THREE from "three";
import React, { useState, useCallback } from "react";
import Hero from "../components/Hero";
import PromptPanel from "../components/PromptPanel";
import StatusStepper from "../components/StatusStepper";
import InspectorCard from "../components/InspectorCard";
import DownloadButton from "../components/DownloadButton";
import RecentAssetsPanel from "../components/RecentAssetsPanel";
import ModelViewer from "../components/ModelViewer";
import { useGeneration } from "../hooks/useGeneration";
import { useRecentAssets } from "../hooks/useRecentAssets";
import "./StudioPage.css";

export default function StudioPage() {
  const { status, progress, stageMessage, result, error, submit } = useGeneration();
  const { addAsset } = useRecentAssets();
  const [modelUrl, setModelUrl] = useState("/models/sample/model.obj");
  const [materialUrl, setMaterialUrl] = useState("/models/sample/model.mtl");
  const [modelMeta, setModelMeta] = useState({ dimensions: null, triangleCount: null });

  const handleGenerate = useCallback((payload) => {
    submit(payload.prompt, payload.quality);
  }, [submit]);

  // When job completes, update model URL and add to recent assets
  React.useEffect(() => {
    if (status === "completed" && result) {
      if (result.download_url) {
        setModelUrl(result.download_url);
      }
      addAsset({
        jobId: result.asset_id || "demo",
        title: "Generated Model",
        prompt: "Generated from prompt",
        createdAt: new Date().toISOString(),
        format: result.file_format || "GLB",
        thumbnail: null,
        hasTexture: result.has_texture,
      });
    }
  }, [status, result, addAsset]);

  const handleModelLoad = useCallback((object) => {
    if (object) {
      const box = new THREE.Box3();
      const size = new THREE.Vector3();
      box.setFromObject(object);
      box.getSize(size);
      let triangles = 0;
      object.traverse((child) => {
        if (child.isMesh && child.geometry) {
          const geo = child.geometry;
          if (geo.index) triangles += geo.index.count / 3;
          else if (geo.attributes?.position) triangles += geo.attributes.position.count / 3;
        }
      });
      setModelMeta({ dimensions: [size.x, size.y, size.z], triangleCount: Math.round(triangles) });
    }
  }, []);

  const isGenerating = status === "submitting" || status === "active";

  return (
    <div className="studio-page">
      <Hero />
      <div className="studio-workspace">
        <div className="glass-panel prompt-panel">
          <PromptPanel onGenerate={handleGenerate} isGenerating={isGenerating} />
        </div>
        <div className="glass-panel viewer-panel">
          <div className="viewer-header">
            <span>3D Viewer</span>
          </div>
          <div className="viewer-canvas">
            <ModelViewer
              modelUrl={modelUrl}
              materialUrl={materialUrl}
              onLoad={handleModelLoad}
              autoRotate={false}
            />
          </div>
        </div>
        <div className="glass-panel info-panel">
          <InspectorCard
            title="Generated Model"
            status={status === "idle" ? null : status}
            format="GLB"
            fileSize={result?.file_size_bytes || null}
            dimensions={modelMeta.dimensions}
            triangleCount={result?.polygon_count || modelMeta.triangleCount}
            hasTexture={result?.has_texture || false}
            generationDate={result?.completed_at || null}
            isEmpty={status === "idle" || !result}
            isError={status === "failed"}
            errorMessage={error?.message}
            onRetry={() => {}}
          />
          <DownloadButton
            fileUrl={result?.download_url || null}
            fileName="polygen-model.glb"
            disabled={!result}
          />
        </div>
      </div>
      <div className="stepper-area">
        <StatusStepper
          status={status === "idle" ? null : status}
          progress={progress}
          stageMessage={stageMessage}
        />
      </div>
      <div className="recent-assets-area">
        <RecentAssetsPanel onPreview={() => {}} />
      </div>
    </div>
  );
}