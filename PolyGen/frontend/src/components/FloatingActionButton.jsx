import React, { useRef } from "react";

export default function FloatingActionButton({ onClick }) {
  const handleClick = () => {
    if (onClick) onClick();
    // Focus the prompt textarea
    const textarea = document.querySelector("#polygen-prompt");
    if (textarea) {
      textarea.scrollIntoView({ behavior: "smooth", block: "center" });
      textarea.focus();
    }
  };

  return (
    <button
      className="fab"
      onClick={handleClick}
      aria-label="New generation"
      title="New generation"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    </button>
  );
}