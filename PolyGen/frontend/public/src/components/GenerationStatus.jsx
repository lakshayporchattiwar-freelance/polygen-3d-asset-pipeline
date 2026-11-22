/**
 * PolyGen generation status UI.
 * Parent component supplies status/progress from the FastAPI job-status API.
 * Supported statuses: idle, queued, processing, completed, failed.
 */
const STATUS = {
  idle: ["Ready to generate", "Enter a prompt to start creating your 3D asset."],
  queued: ["Queued", "Your request is waiting for a generation worker."],
  processing: ["Generating your 3D model", "PolyGen is working on your asset."],
  completed: ["Generation complete", "Your 3D asset is ready to preview and download."],
  failed: ["Generation failed", "Something went wrong while creating your asset."],
};

export default function GenerationStatus({
  status = "idle",
  progress = 0,
  message = "",
  error = "",
  assetUrl = "",
  onRetry,
  onPreview,
}) {
  const current = STATUS[status] ? status : "idle";
  const [title, description] = STATUS[current];
  const active = current === "queued" || current === "processing";
  const percent = Math.min(100, Math.max(0, Number(progress) || 0));

  return (
    <section style={s.card} aria-live="polite">
      <header style={s.header}>
        <div>
          <p style={s.eyebrow}>GENERATION STATUS</p>
          <h3 style={s.title}>{title}</h3>
        </div>
        <span style={{ ...s.badge, ...s.badges[current] }}>
          <span style={s.dot} /> {current.toUpperCase()}
        </span>
      </header>

      <p style={s.description}>{message || description}</p>

      {active && (
        <div style={s.progressSection}>
          <div style={s.progressLabels}>
            <span>Progress</span><strong>{percent}%</strong>
          </div>
          <div
            style={s.track}
            role="progressbar"
            aria-label="3D model generation progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <div style={{ ...s.fill, width: `${percent}%` }} />
          </div>
          <p style={s.helper}>Keep this page open while your model is being generated.</p>
        </div>
      )}

      {current === "completed" && (
        <div style={s.success}>
          <div style={{ flex: 1 }}>
            <strong style={{ color: "#bbf7d0" }}>Your asset is ready</strong>
            <p style={s.helper}>Preview the model or download the GLB file.</p>
          </div>
          {assetUrl && <a href={assetUrl} download style={s.download}>Download GLB</a>}
          {onPreview && (
            <button type="button" style={s.secondary} onClick={() => onPreview(assetUrl)}>
              Preview model
            </button>
          )}
        </div>
      )}

      {current === "failed" && (
        <div role="alert" style={s.errorBox}>
          <p style={{ margin: 0 }}>{error || "Please try again or check the server logs."}</p>
          {onRetry && <button type="button" style={s.retry} onClick={onRetry}>Try again</button>}
        </div>
      )}
    </section>
  );
}

const s = {
  card: {
    boxSizing: "border-box", width: "100%", padding: 22,
    border: "1px solid #293449", borderRadius: 16,
    background: "#111827", color: "#f8fafc",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" },
  eyebrow: { margin: "0 0 7px", color: "#8b9bb4", fontSize: 10, fontWeight: 700, letterSpacing: "1.6px" },
  title: { margin: 0, fontSize: 19 },
  badge: { display: "inline-flex", alignItems: "center", gap: 7, padding: "7px 10px", borderRadius: 999, fontSize: 10, fontWeight: 700 },
  badges: {
    idle: { color: "#cbd5e1", background: "#263244" },
    queued: { color: "#fcd34d", background: "#3a321d" },
    processing: { color: "#93c5fd", background: "#1e3552" },
    completed: { color: "#86efac", background: "#173b2c" },
    failed: { color: "#fca5a5", background: "#44252b" },
  },
  dot: { width: 7, height: 7, borderRadius: "50%", background: "currentColor" },
  description: { margin: "13px 0 0", color: "#aab6c8", fontSize: 13, lineHeight: 1.6 },
  progressSection: { marginTop: 23 },
  progressLabels: { display: "flex", justifyContent: "space-between", marginBottom: 9, color: "#cbd5e1", fontSize: 12 },
  track: { height: 9, overflow: "hidden", borderRadius: 999, background: "#263449" },
  fill: { height: "100%", borderRadius: 999, background: "#818cf8", transition: "width 250ms ease" },
  helper: { margin: "9px 0 0", color: "#8492a8", fontSize: 11, lineHeight: 1.5 },
  success: { display: "flex", alignItems: "center", flexWrap: "wrap", gap: 12, marginTop: 20, padding: 14, border: "1px solid #28543e", borderRadius: 11, background: "#142b23" },
  download: { padding: "9px 12px", borderRadius: 8, background: "#4f46e5", color: "#fff", textDecoration: "none", fontSize: 12, fontWeight: 700 },
  secondary: { padding: "9px 12px", border: "1px solid #52627a", borderRadius: 8, background: "transparent", color: "#e2e8f0", fontSize: 12, cursor: "pointer" },
  errorBox: { marginTop: 18, padding: 14, border: "1px solid #71343d", borderRadius: 10, background: "#321d24", color: "#fecaca", fontSize: 12, lineHeight: 1.6 },
  retry: { marginTop: 12, padding: "8px 12px", border: 0, borderRadius: 7, background: "#b45360", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" },
};