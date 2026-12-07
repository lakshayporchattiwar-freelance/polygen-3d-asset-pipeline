export default function Divider({ label, className = "" }) {
  if (label) {
    return (
      <div className={`ui-divider-with-label ${className}`}>
        <span />
        <small>{label}</small>
        <span />
      </div>
    );
  }

  return <hr className={`ui-divider ${className}`} />;
}
