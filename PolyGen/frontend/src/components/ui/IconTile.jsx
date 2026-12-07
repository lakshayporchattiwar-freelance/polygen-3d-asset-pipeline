export default function IconButton({
  children,
  label,
  className = "",
  ...props
}) {
  if (!label) {
    console.warn("IconButton requires an accessible label.");
  }

  return (
    <button
      type="button"
      className={`ui-icon-button ${className}`}
      aria-label={label}
      title={label}
      {...props}
    >
      {children}
    </button>
  );
}
