
import React, { useState, useCallback, useEffect, useRef } from "react";
import "./DownloadButton.css";

function getDownloadError(status) {
  if (status === 401 || status === 403) {
    return "You are not authorized to download this model. Please sign in again.";
  }

  if (status === 404) {
    return "The generated file could not be found. It may have expired or been removed.";
  }

  if (status === 409) {
    return "The model is not ready for download yet.";
  }

  if (status >= 500) {
    return "The server could not prepare your file. Please try again.";
  }

  return `Download failed (${status}). Please try again.`;
}

export default function DownloadButton({
  fileUrl,
  fileName = "polygen-model.glb",
  disabled = false,
  onDownload,
  modelObject = null,
}) {
  const [state, setState] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const successTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) {
        window.clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  const handleDownload = useCallback(async () => {
    if (disabled || (!fileUrl && !modelObject) || state === "preparing") {
      return;
    }

    setState("preparing");
    setErrorMsg("");

    let objectUrl = null;

    try {
      let blob;

      // The backend file is preferred whenever a URL is supplied.
      if (fileUrl) {
        const response = await fetch(fileUrl, {
          method: "GET",
          credentials: "same-origin",
        });

        if (!response.ok) {
          throw new Error(getDownloadError(response.status));
        }

        blob = await response.blob();

        if (!blob || blob.size === 0) {
          throw new Error("The downloaded file is empty. Please try again.");
        }
      } else if (modelObject) {
        // Load GLTFExporter only when a local model export is requested.
        const { GLTFExporter } = await import(
          "three/addons/exporters/GLTFExporter.js"
        );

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
        throw new Error("No downloadable model is available.");
      }

      objectUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = fileName;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setState("success");

      if (typeof onDownload === "function") {
        onDownload();
      }

      successTimerRef.current = window.setTimeout(() => {
        setState("idle");
      }, 2000);
    } catch (error) {
      console.error("Model download failed:", error);
      setState("error");
      setErrorMsg(
        error?.message || "Unable to download the 3D model."
      );
    } finally {
      if (objectUrl) {
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
      }
    }
  }, [fileUrl, modelObject, fileName, disabled, state, onDownload]);

  const isUnavailable = disabled || (!fileUrl && !modelObject);

  return (
    <div className="download-btn-container">
      <button
        type="button"
        className={`download-btn ${state}`}
        onClick={handleDownload}
        disabled={isUnavailable || state === "preparing"}
        aria-label={`Download ${fileName}`}
      >
        <span className="download-btn-icon" aria-hidden="true">
          {state === "preparing"
            ? "\u25F7"
            : state === "success"
              ? "\u2713"
              : state === "error"
                ? "\u21BB"
                : "\u2193"}
        </span>

        <span>
          {state === "preparing"
            ? "Preparing Download..."
            : state === "success"
              ? "Download Started"
              : state === "error"
                ? "Retry Download"
                : "Download GLB"}
        </span>
      </button>

      {state === "error" && errorMsg && (
        <p className="download-error" role="alert">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
