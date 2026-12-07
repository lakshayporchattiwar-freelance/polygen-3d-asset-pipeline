import React, { useState, useCallback } from "react";

export default function DownloadButton({ fileUrl, fileName = "asset.glb", disabled = false, onDownload }) {
  const [state, setState] = useState("idle"); // idle, downloading, success, error
  const [errorMsg, setErrorMsg] = useState("");

  const handleDownload = useCallback(async () => {
    if (!fileUrl || disabled || state === "downloading") return;

    setState("downloading");
    setErrorMsg("");

    try {
      const response = await fetch(fileUrl);
      if (!response.ok) {
        throw new Error(`Download failed: ${response.status}`);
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

      setState("success");
      if (onDownload) onDownload();
      setTimeout(() => setState("idle"), 3000);
    } catch (err) {
      setState("error");
      setErrorMsg(err?.message || "Download failed.");
    }
  }, [fileUrl, fileName, disabled, state, onDownload]);

  return (
    <div className="download-btn-container">
      <button
        className={`download-btn ${state}`}
        onClick={handleDownload}
        disabled={disabled || !fileUrl || state === "downloading"}
        aria-label={`Download ${fileName}`}
      >
        {state === "downloading" && "Downloading..."}
        {state === "success" && "✓ Downloaded"}
        {state === "error" && "Retry Download"}
        {state === "idle" && "↓ Download"}
      </button>
      {state === "error" && errorMsg && (
        <p className="download-error" role="alert">{errorMsg}</p>
      )}
    </div>
  );
}