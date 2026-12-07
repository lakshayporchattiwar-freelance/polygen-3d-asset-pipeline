
import React, { useState, useCallback } from "react";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";

export default function DownloadButton({
  fileUrl,
  fileName = "polygen-model.glb",
  disabled = false,
  onDownload,
  modelObject = null,
}) {
  const [state, setState] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleDownload = useCallback(async () => {
    if ((!modelObject && !fileUrl) || disabled || state === "downloading") {
      return;
    }

    setState("downloading");
    setErrorMsg("");

    let objectUrl = null;

    try {
      let blob;

      if (modelObject) {
        // Export the currently loaded Three.js model as binary GLB.
        const exporter = new GLTFExporter();

        const glbData = await new Promise((resolve, reject) => {
          exporter.parse(
            modelObject,
            resolve,
            reject,
            {
              binary: true,
              onlyVisible: true,
              embedImages: true,
            }
          );
        });

        blob = new Blob([glbData], {
          type: "model/gltf-binary",
        });
      } else {
        // Fallback: download the generated model from the backend.
        const response = await fetch(fileUrl);

        if (!response.ok) {
          throw new Error(`Download failed: ${response.status}`);
        }

        blob = await response.blob();
      }

      objectUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = fileName;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setState("success");

      if (onDownload) {
        onDownload();
      }
    } catch (error) {
      console.error("Model export failed:", error);

      setState("error");
      setErrorMsg(
        error?.message || "Unable to export the 3D model."
      );
    } finally {
      if (objectUrl) {
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      }
    }
  }, [modelObject, fileUrl, fileName, disabled, state, onDownload]);

  return (
    <div className="download-btn-container">
      <button
        type="button"
        className={`download-btn ${state}`}
        onClick={handleDownload}
        disabled={
          disabled ||
          (!modelObject && !fileUrl) ||
          state === "downloading"
        }
        aria-label={`Export ${fileName}`}
      >
        {state === "downloading" && "Exporting..."}
        {state === "success" && "Export Successful"}
        {state === "error" && "Retry Export"}
        {state === "idle" && "Download GLB"}
      </button>

      {state === "error" && errorMsg && (
        <p className="download-error" role="alert">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
