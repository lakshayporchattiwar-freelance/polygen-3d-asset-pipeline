export default function Logo({
  src = "/logo.svg",
  alt = "PolyGen",
  className = "",
}) {
  return (
    <span className={`ui-logo ${className}`}>
      <img src={src} alt={alt} />
    </span>
  );
}
