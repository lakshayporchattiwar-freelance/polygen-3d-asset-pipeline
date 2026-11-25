import React from "react";

export default function GlassPanel({ variant = "primary", children, className = "", ...props }) {
  const variantClass = variant === "primary" ? "glass-primary" : variant === "secondary" ? "glass-secondary" : "glass-floating";
  return (
    <div className={`${variantClass} ${className}`} {...props}>
      {children}
    </div>
  );
}