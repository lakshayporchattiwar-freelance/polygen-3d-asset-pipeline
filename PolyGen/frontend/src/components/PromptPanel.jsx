import { useState, useCallback, useRef } from "react";
import "./PromptPanel.css";

export default function PromptPanel({
  onGenerate,
  isGenerating = false,
  initialPrompt = "",
}) {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [quality, setQuality] = useState("standard");
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("text");
  const textareaRef = useRef(null);

  const examples = [
    "A medieval sword with engraved details and a glowing blue sapphire",
    "A futuristic robotic dragon with violet metallic armor",
    "A fantasy forest tree with twisted roots and glowing leaves",
    "A detailed treasure chest with iron bands and golden lock",
    "A stylized sci-fi helmet with a visor and antenna",
  ];

  const charCount = prompt.length;
  const isValid = charCount >= 10 && charCount <= 500;

  const handleSubmit = useCallback(
    (event) => {
      event.preventDefault();
      const cleanedPrompt = prompt.trim();

      if (!cleanedPrompt) {
        setError("Please describe the 3D model you want to generate.");
        return;
      }
      if (cleanedPrompt.length < 10) {
        setError("Please enter at least 10 characters.");
        return;
      }
      if (cleanedPrompt.length > 500) {
        setError("Prompt must be 500 characters or fewer.");
        return;
      }

      setError("");
      if (typeof onGenerate === "function") {
        onGenerate({ prompt: cleanedPrompt, quality, format: "glb" });
      }
    },
    [prompt, quality, onGenerate]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        handleSubmit(e);
      }
    },
    [handleSubmit]
  );

  const handleClear = useCallback(() => {
    setPrompt("");
    setError("");
    textareaRef.current?.focus();
  }, []);

  return (
    <section className="prompt-panel glass" aria-labelledby="polygen-prompt-title">
      <div className="prompt-header">
        <div>
          <p className="prompt-eyebrow">CREATE WITH AI</p>
          <h2 id="polygen-prompt-title" className="prompt-title">
            Turn your ideas into 3D
          </h2>
          <p className="prompt-subtitle">
            Describe an object, character, or scene. PolyGen will turn your prompt into a 3D asset.
          </p>
        </div>
        <span className="prompt-badge">GLB EXPORT</span>
      </div>

      <div className="prompt-tabs" role="tablist" aria-label="Prompt options">
        <button
          role="tab"
          aria-selected={activeTab === "text"}
          className={`prompt-tab ${activeTab === "text" ? "active" : ""}`}
          onClick={() => setActiveTab("text")}
        >
          Text Prompt
        </button>
        <button
          role="tab"
          aria-selected={activeTab === "examples"}
          className={`prompt-tab ${activeTab === "examples" ? "active" : ""}`}
          onClick={() => setActiveTab("examples")}
        >
          Example Prompts
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {activeTab === "text" && (
          <>
            <label htmlFor="polygen-prompt" className="prompt-label">
              Describe your 3D model
            </label>
            <textarea
              id="polygen-prompt"
              ref={textareaRef}
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                if (error) setError("");
              }}
              onKeyDown={handleKeyDown}
              placeholder="Describe the 3D model you want to create…"
              rows={5}
              maxLength={500}
              disabled={isGenerating}
              className="prompt-textarea"
              aria-describedby="prompt-hint prompt-counter"
            />
            <div className="prompt-meta">
              <span id="prompt-hint" className="prompt-hint">
                Be specific about shape, material, and style.
              </span>
              <span id="prompt-counter" className="prompt-counter">
                {charCount}/500
              </span>
            </div>
          </>
        )}

        {activeTab === "examples" && (
          <div className="prompt-examples">
            <p className="examples-title">Click an example to fill the prompt</p>
            <div className="example-chips">
              {examples.map((example) => (
                <button
                  key={example}
                  type="button"
                  disabled={isGenerating}
                  className="example-chip"
                  onClick={() => {
                    setPrompt(example);
                    setError("");
                    setActiveTab("text");
                  }}
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="prompt-error">
            {error}
          </p>
        )}

        <div className="prompt-settings">
          <div className="quality-group">
            <label htmlFor="polygen-quality" className="prompt-label">
              Generation quality
            </label>
            <select
              id="polygen-quality"
              value={quality}
              onChange={(e) => setQuality(e.target.value)}
              disabled={isGenerating}
              className="prompt-select"
            >
              <option value="draft">Draft — faster preview</option>
              <option value="standard">Standard (Recommended)</option>
              <option value="high">High — more detail</option>
            </select>
          </div>

          <div className="prompt-actions">
            <button
              type="button"
              onClick={handleClear}
              disabled={isGenerating || !prompt}
              className="btn-secondary"
            >
              Clear
            </button>
            <button
              type="submit"
              disabled={isGenerating || !isValid}
              className="btn-primary"
            >
              {isGenerating ? (
                <>
                  <span className="btn-spinner"></span>
                  Generating...
                </>
              ) : (
                <>
                  <span className="btn-icon">✦</span>
                  Generate 3D
                </>
              )}
            </button>
          </div>
        </div>

        <p className="prompt-shortcut">
          Tip: Press <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to generate
        </p>
      </form>
    </section>
  );
}