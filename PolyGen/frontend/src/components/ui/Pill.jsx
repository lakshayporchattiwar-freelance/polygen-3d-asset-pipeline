export default function Pill({
  children,
  active = false,
  className = "",
}) {
  return (
    <span className={`ui-pill ${active ? "is-active" : ""} ${className}`}>
      {children}
    </span>
  );
}
