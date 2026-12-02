import { useRef } from "react";

export default function Tabs({
  tabs = [],
  value,
  onChange,
  label = "Content sections",
}) {
  const refs = useRef([]);

  function handleKeyDown(event, index) {
    let next = index;

    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") {
      next = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;

    event.preventDefault();
    onChange?.(tabs[next].value);
    refs.current[next]?.focus();
  }

  return (
    <div className="ui-tabs" role="tablist" aria-label={label}>
      {tabs.map((tab, index) => (
        <button
          key={tab.value}
          ref={(node) => (refs.current[index] = node)}
          id={`tab-${tab.value}`}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          aria-controls={`panel-${tab.value}`}
          tabIndex={value === tab.value ? 0 : -1}
          className={`ui-tab ${value === tab.value ? "is-active" : ""}`}
          onClick={() => onChange?.(tab.value)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
