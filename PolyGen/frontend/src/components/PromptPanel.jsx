import { useState, useCallback, useRef, useId } from "react";
import "./PromptPanel.css";

const EXAMPLES = [
  "A medieval sword with engraved details and a glowing blue sapphire",
  "A futuristic robotic dragon with violet metallic armor",
  "A fantasy forest tree with twisted roots and glowing leaves",
  "A detailed treasure chest with iron bands and golden lock",
  "A stylized sci-fi helmet with a visor and antenna",
];
const TABS = ["text", "examples", "advanced"];

export default function PromptPanel({ onGenerate, isGenerating = false, initialPrompt = "", demoEnabled = false }) {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [quality, setQuality] = useState("standard");
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("text");
  const textareaRef = useRef(null);
  const tabId = useId();
  const cleanedLength = prompt.trim().length;
  const isValid = cleanedLength >= 10 && cleanedLength <= 500;

  const selectTab = useCallback((tab) => setActiveTab(tab), []);
  const onTabKeyDown = useCallback((event) => {
    const index = TABS.indexOf(activeTab);
    let next = null;
    if (event.key === "ArrowRight") next = TABS[(index + 1) % TABS.length];
    if (event.key === "ArrowLeft") next = TABS[(index - 1 + TABS.length) % TABS.length];
    if (event.key === "Home") next = TABS[0];
    if (event.key === "End") next = TABS[TABS.length - 1];
    if (next) { event.preventDefault(); setActiveTab(next); document.getElementById(`${tabId}-${next}`)?.focus(); }
  }, [activeTab, tabId]);

  const handleSubmit = useCallback((event) => {
    event.preventDefault();
    const value = prompt.trim();
    if (value.length < 10) { setError("Please enter at least 10 characters."); setActiveTab("text"); textareaRef.current?.focus(); return; }
    if (value.length > 500) { setError("Prompt must be 500 characters or fewer."); return; }
    setError("");
    onGenerate?.({ prompt: value, quality });
  }, [prompt, quality, onGenerate]);

  const handleKeyDown = useCallback((event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") { event.preventDefault(); handleSubmit(event); }
  }, [handleSubmit]);

  const clearPrompt = () => { setPrompt(""); setError(""); textareaRef.current?.focus(); };
  const fillExample = (value) => { setPrompt(value); setError(""); setActiveTab("text"); requestAnimationFrame(() => textareaRef.current?.focus()); };
  const randomExample = () => fillExample(EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)]);

  const tab = (key, label) => (
    <button key={key} id={`${tabId}-${key}`} type="button" role="tab" aria-selected={activeTab === key} aria-controls={`${tabId}-panel`} tabIndex={activeTab === key ? 0 : -1} className={`prompt-tab ${activeTab === key ? "active" : ""}`} onClick={() => selectTab(key)} onKeyDown={onTabKeyDown}>{label}</button>
  );

  return (
    <section className="prompt-panel glass" aria-labelledby="polygen-prompt-title">
      <div className="prompt-header"><div><p className="prompt-eyebrow">CREATE WITH AI</p><h2 id="polygen-prompt-title" className="prompt-title">Turn your ideas into 3D</h2><p className="prompt-subtitle">Describe an object, character, or scene. PolyGen will turn your prompt into a 3D asset.</p></div><span className="prompt-badge">GLB EXPORT</span></div>
      {demoEnabled && <span className="prompt-demo-badge">DEVELOPMENT DEMO</span>}
      <div className="prompt-tabs" role="tablist" aria-label="Prompt options">{tab("text", "Text Prompt")}{tab("examples", "Example Prompts")}{tab("advanced", "Advanced Settings")}</div>
      <form onSubmit={handleSubmit}>
        <div id={`${tabId}-panel`} role="tabpanel" aria-labelledby={`${tabId}-${activeTab}`} tabIndex={0}>
          {activeTab === "text" && <><div className="prompt-label-row"><label htmlFor="polygen-prompt" className="prompt-label">Describe your 3D model</label><button type="button" className="prompt-random-button" onClick={randomExample} disabled={isGenerating} aria-label="Insert a random example prompt">✦ Try an example</button></div><textarea id="polygen-prompt" ref={textareaRef} value={prompt} onChange={e => { setPrompt(e.target.value); if (error) setError(""); }} onKeyDown={handleKeyDown} placeholder="Describe the 3D model you want to create…" rows={5} maxLength={500} disabled={isGenerating} className="prompt-textarea" aria-describedby="prompt-hint prompt-counter" /><div className="prompt-meta"><span id="prompt-hint" className="prompt-hint">Be specific about shape, material, and style.</span><span id="prompt-counter" className="prompt-counter">{prompt.length}/500</span></div></>}
          {activeTab === "examples" && <div className="prompt-examples"><p className="examples-title">Choose an example to fill your prompt. It will not submit automatically.</p><div className="example-chips">{EXAMPLES.map(example => <button key={example} type="button" disabled={isGenerating} className="example-chip" onClick={() => fillExample(example)}>{example}</button>)}</div></div>}
          {activeTab === "advanced" && <div className="prompt-advanced"><h3>Generation quality</h3><p>Choose the quality tier sent to the generation API. Other generation settings are not available yet.</p><div className="quality-reference"><p><strong>Draft</strong> — faster preview tier</p><p><strong>Standard</strong> — balanced quality (default)</p><p><strong>High</strong> — higher-detail tier</p></div></div>}
        </div>
        {error && <p role="alert" className="prompt-error">{error}</p>}
        <div className="prompt-settings"><div className="quality-group"><label htmlFor="polygen-quality" className="prompt-label">Generation quality</label><select id="polygen-quality" value={quality} onChange={e => setQuality(e.target.value)} disabled={isGenerating} className="prompt-select"><option value="draft">Draft — faster preview</option><option value="standard">Standard (Recommended)</option><option value="high">High — more detail</option></select></div><div className="prompt-actions"><button type="button" onClick={clearPrompt} disabled={isGenerating || !prompt} className="btn-secondary">Clear</button><button type="submit" disabled={isGenerating || !isValid} className="btn-primary" aria-busy={isGenerating}>{isGenerating ? <><span className="btn-spinner" aria-hidden="true" />Generating…</> : <><span className="btn-icon" aria-hidden="true">✦</span>Generate 3D</>}</button></div></div>
        <p className="prompt-shortcut">Tip: Press <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to generate</p>
      </form>
    </section>
  );
}
