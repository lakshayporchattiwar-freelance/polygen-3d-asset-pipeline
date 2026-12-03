
import React, { useRef, useState } from "react";
import "./ui.css";

const Tabs = ({ tabs = [] }) => {
  const [activeTab, setActiveTab] = useState(0);
  const tabRefs = useRef([]);

  const handleKeyDown = (event, index) => {
    let nextIndex = index;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    setActiveTab(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  if (!tabs.length) return null;

  const selectedTab = tabs[activeTab];

  return (
    <div className="tabs-container">
      {/* Tab buttons */}
      <div className="tabs-list" role="tablist" aria-label="Content sections">
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(element) => (tabRefs.current[index] = element)}
            id={`tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === index}
            aria-controls={`panel-${tab.id}`}
            tabIndex={activeTab === index ? 0 : -1}
            className={`tab-button ${
              activeTab === index ? "active" : ""
            }`}
            onClick={() => setActiveTab(index)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Corresponding tab panel */}
      <div
        id={`panel-${selectedTab.id}`}
        role="tabpanel"
        aria-labelledby={`tab-${selectedTab.id}`}
        tabIndex={0}
        className="tab-panel"
      >
        {selectedTab.content}
      </div>
    </div>
  );
};

export default Tabs;
