import { useState } from "react";

/**
 * PolyGen prompt panel.
 *
 * Usage:
 * <PromptPanel
 *   onGenerate={(payload) => console.log(payload)}
 *   isGenerating={false}
 * />
 *
 * The parent component is responsible for sending the payload to the API.
 */
export default function PromptPanel({
  onGenerate,
  isGenerating = false,
  initialPrompt = "",
}) {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [quality, setQuality] = useState("standard");
  const [error, setError] = useState("");

  const examples = [
    "A medieval sword with a glowing blue sapphire",
    "A small modern house with glass walls and a wooden roof",
    "A cute low-poly robot with a friendly expression",
  ];

  const handleSubmit = (event) => {
    event.preventDefault();

    const cleanedPrompt = prompt.trim();

    if (!cleanedPrompt) {
      setError("Please describe the 3D model you want to generate.");
      return;
    }

    if (cleanedPrompt.length < 8) {
      setError("Please enter a more detailed description (at least 8 characters).");
      return;
    }

    setError("");

    if (typeof onGenerate === "function") {
      onGenerate({
        prompt: cleanedPrompt,
        quality,
        format: "glb",
      });
    }
  };

  return (
    <section style={styles.panel} aria-labelledby="polygen-prompt-title">
      <div style={styles.headingRow}>
        <div>
          <p style={styles.eyebrow}>CREATE WITH AI</p>
          <h2 id="polygen-prompt-title" style={styles.title}>
            Turn your ideas into 3D
          </h2>
          <p style={styles.subtitle}>
            Describe an object, character, or scene. PolyGen will turn your
            prompt into a 3D asset.
          </p>
        </div>
        <span style={styles.formatBadge}>GLB EXPORT</span>
      </div>

      <form onSubmit={handleSubmit}>
        <label htmlFor="polygen-prompt" style={styles.label}>
          Describe your 3D model
        </label>

        <textarea
          id="polygen-prompt"
          value={prompt}
          onChange={(event) => {
            setPrompt(event.target.value);
            if (error) setError("");
          }}
          placeholder="Example: A medieval sword with a glowing blue sapphire..."
          rows={5}
          maxLength={1000}
          disabled={isGenerating}
          style={styles.textarea}
        />

        <div style={styles.metaRow}>
          <span style={styles.hint}>Be specific about shape, material, and style.</span>
          <span style={styles.counter}>{prompt.length}/1000</span>
        </div>

        {error && (
          <p role="alert" style={styles.error}>
            {error}
          </p>
        )}

        <div style={styles.settingsRow}>
          <div style={styles.qualityGroup}>
            <label htmlFor="polygen-quality" style={styles.label}>
              Generation quality
            </label>
            <select
              id="polygen-quality"
              value={quality}
              onChange={(event) => setQuality(event.target.value)}
              disabled={isGenerating}
              style={styles.select}
            >
              <option value="draft">Draft — faster preview</option>
              <option value="standard">Standard</option>
              <option value="high">High — more detail</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            style={{
              ...styles.button,
              ...(isGenerating ? styles.buttonDisabled : {}),
            }}
          >
            {isGenerating ? "Generating..." : "Generate 3D Model"}
          </button>
        </div>
      </form>

      <div style={styles.examples}>
        <p style={styles.examplesTitle}>Need inspiration? Try a prompt</p>
        <div style={styles.exampleList}>
          {examples.map((example) => (
            <button
              key={example}
              type="button"
              disabled={isGenerating}
              onClick={() => {
                setPrompt(example);
                setError("");
              }}
              style={styles.exampleButton}
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

const styles = {
  panel: {
    width: "100%",
    boxSizing: "border-box",
    padding: "clamp(20px, 4vw, 32px)",
    border: "1px solid #293449",
    borderRadius: "18px",
    background: "#111827",
    color: "#f8fafc",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  headingRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "16px",
    flexWrap: "wrap",
    marginBottom: "26px",
  },
  eyebrow: {
    margin: "0 0 8px",
    color: "#8b9bb4",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "1.8px",
  },
  title: {
    margin: 0,
    fontSize: "clamp(22px, 4vw, 30px)",
    lineHeight: 1.2,
  },
  subtitle: {
    maxWidth: "620px",
    margin: "10px 0 0",
    color: "#aab6c8",
    fontSize: "14px",
    lineHeight: 1.6,
  },
  formatBadge: {
    padding: "7px 10px",
    border: "1px solid #3b4b65",
    borderRadius: "8px",
    color: "#a9c7ff",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.8px",
  },
  label: {
    display: "block",
    marginBottom: "9px",
    color: "#e2e8f0",
    fontSize: "13px",
    fontWeight: 600,
  },
  textarea: {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    resize: "vertical",
    minHeight: "125px",
    padding: "15px",
    border: "1px solid #3b4960",
    borderRadius: "11px",
    outline: "none",
    background: "#0b1220",
    color: "#f8fafc",
    font: "inherit",
    fontSize: "14px",
    lineHeight: 1.6,
  },
  metaRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    marginTop: "8px",
    color: "#8492a8",
    fontSize: "11px",
  },
  hint: { lineHeight: 1.5 },
  counter: { whiteSpace: "nowrap" },
  error: {
    margin: "12px 0 0",
    color: "#fca5a5",
    fontSize: "13px",
  },
  settingsRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: "16px",
    flexWrap: "wrap",
    marginTop: "22px",
  },
  qualityGroup: {
    flex: "1 1 190px",
    maxWidth: "300px",
  },
  select: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 12px",
    border: "1px solid #3b4960",
    borderRadius: "9px",
    background: "#0b1220",
    color: "#e2e8f0",
    font: "inherit",
    fontSize: "13px",
  },
  button: {
    minHeight: "43px",
    padding: "0 20px",
    border: 0,
    borderRadius: "9px",
    background: "#6366f1",
    color: "#ffffff",
    font: "inherit",
    fontSize: "13px",
    fontWeight: 700,
    cursor: "pointer",
  },
  buttonDisabled: {
    opacity: 0.6,
    cursor: "not-allowed",
  },
  examples: {
    marginTop: "25px",
    paddingTop: "20px",
    borderTop: "1px solid #293449",
  },
  examplesTitle: {
    margin: "0 0 11px",
    color: "#aab6c8",
    fontSize: "12px",
    fontWeight: 600,
  },
  exampleList: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  },
  exampleButton: {
    padding: "8px 11px",
    border: "1px solid #35435a",
    borderRadius: "999px",
    background: "#182235",
    color: "#cbd5e1",
    font: "inherit",
    fontSize: "11px",
    textAlign: "left",
    cursor: "pointer",
  },
};