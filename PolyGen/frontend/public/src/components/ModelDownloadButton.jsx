
import React, { useState } from "react";
import "./ModelDownloadButton.css";

const ModelDownloadButton = ({
  fileUrl = "",
  fileName = "polygen-model.glb",
  disabled = false,
  className = "",
  onDownload,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState("");

  const handleDownload = async () => {
    if (!fileUrl || disabled || isDownloading) return;

    setError("");
    setIsDownloading(true);

    try {
      const response = await fetch(fileUrl);

      if (!response.ok) {
        throw new Error(`Download failed (${response.status})`);
      }

      const blob = await response.blob();
      const objectUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(objectUrl);
      onDownload?.();
    } catch (err) {
      console.error("Model download error:", err);
      setError("Unable to download the model. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className={`model-download-wrapper ${className}`}>
      <button
        type="button"
        className="model-download-button"
        onClick={handleDownload}
        disabled={!fileUrl || disabled || isDownloading}
      >
        {isDownloading ? (
          <>
            <span className="download-spinner" />
            Downloading...
          </>
        ) : (
          <>
            <span aria-hidden="true">↓</span>
            Download 3D Model
          </>
        )}
      </button>

      {error && (
        <p className="model-download-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

export default ModelDownloadButton;