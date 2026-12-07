export default function Button({
  children,
  variant = "primary-gradient",
  size = "md",
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  ...props
}) {
  const variants = {
    "primary-gradient": "ui-button--primary",
    "secondary-glass": "ui-button--secondary",
    ghost: "ui-button--ghost",
  };

  return (
    <button
      type={type}
      className={`ui-button ${variants[variant] || variants["primary-gradient"]} ui-button--${size} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading}
      {...props}
    >
      {loading && <span className="ui-button__spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}
