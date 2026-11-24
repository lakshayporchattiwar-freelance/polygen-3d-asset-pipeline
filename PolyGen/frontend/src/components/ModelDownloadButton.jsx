import React, { useState, useCallback } from "react";
import "./ModelDownloadButton.css";

export default function ModelDownloadButton({
  fileUrl,
  fileName = "generated-asset.glb",
  disabled = false,
  onDownload,
}) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleDownload = useCallback(async () => {
    if (!fileUrl || disabled || downloading) return;

    setDownloading(true);
    setError(null);
    setSuccess(false);

    try {
      // Fetch the file as blob for reliable download
      const response = await fetch(fileUrl);
      if (!response.ok) {
        throw new Error(`Download failed: ${response.status} ${response.statusText}`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setSuccess(true);
      if (onDownload) onDownload();

      // Reset success state after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err?.message || "Download failed. Please try again.");
    } finally {
      setDownloading(false);
    }
  }, [fileUrl, fileName, disabled, downloading, onDownload]);

  return (
    <div className="download-button-container">
      <button
        className={`download-button ${downloading ? "downloading" : ""} ${success ? "success" : ""}`}
        onClick={handleDownload}
        disabled={disabled || downloading || !fileUrl}
        aria-label={`Download ${fileName}`}
      >
        {downloading ? (
          <>
            <span className="download-spinner"></span>
            Downloading...
          </>
        ) : success ? (
          <>
            <span className="download-check">✓</span>
            Downloaded
          </>
        ) : (
          <>
            <span className="download-icon">↓</span>
            Download
          </>
        )}
      </button>
      {error && (
        <p className="download-error" role="alert">
          {error}
          <button className="download-retry" onClick={handleDownload}>
            Retry
          </button>
        </p>
      )}
    </div>
  );
}