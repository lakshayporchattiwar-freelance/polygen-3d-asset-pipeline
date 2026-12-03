export default function IconTile({
  children,
  className = "",
  ...props
}) {
  return (
    <span className={`ui-icon-tile ${className}`} {...props}>
      {children}
    </span>
  );
}