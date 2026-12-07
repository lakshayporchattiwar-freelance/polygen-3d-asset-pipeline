export default function Chip({
  children,
  active = false,
  onClick,
  className = "",
  ...props
}) {
  const Tag = onClick ? "button" : "span";

  return (
    <Tag
      type={onClick ? "button" : undefined}
      className={`ui-chip ${active ? "is-active" : ""} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </Tag>
  );
}
