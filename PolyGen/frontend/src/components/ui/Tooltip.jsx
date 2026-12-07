export default function Tooltip({
  children,
  text,
  className = "",
}) {
  return (
    <span className={`ui-tooltip ${className}`}>
      {children}
      <span className="ui-tooltip__content" role="tooltip">
        {text}
      </span>
    </span>
  );
}
