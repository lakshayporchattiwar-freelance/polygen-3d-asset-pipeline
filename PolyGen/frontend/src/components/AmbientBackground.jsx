import "./AmbientBackground.css";

const crystals = [
  { className: "crystal crystal--one", shape: "diamond" },
  { className: "crystal crystal--two", shape: "sphere" },
  { className: "crystal crystal--three", shape: "diamond" },
  { className: "crystal crystal--four", shape: "sphere" },
  { className: "crystal crystal--five", shape: "diamond" },
  { className: "crystal crystal--six", shape: "sphere" },
  { className: "crystal crystal--seven", shape: "diamond" },
];

export default function AmbientBackground() {
  return (
    <div className="ambient-background" aria-hidden="true">
      <div className="ambient-background__glow ambient-background__glow--left" />
      <div className="ambient-background__glow ambient-background__glow--right" />

      <svg
        className="ambient-background__landscape"
        viewBox="0 0 1440 500"
        preserveAspectRatio="none"
        focusable="false"
      >
        <path
          d="M0 320 L120 190 L210 300 L310 155 L430 320 L540 220 L650 350 L0 500 Z"
          fill="rgba(167,139,250,.09)"
        />
        <path
          d="M1440 310 L1330 180 L1230 295 L1120 150 L1010 320 L900 230 L800 360 L1440 500 Z"
          fill="rgba(54,191,209,.07)"
        />
      </svg>

      <div className="ambient-background__ring ambient-background__ring--one" />
      <div className="ambient-background__ring ambient-background__ring--two" />

      {crystals.map((crystal) => (
        <span
          key={crystal.className}
          className={`${crystal.className} ${crystal.shape}`}
        />
      ))}
    </div>
  );
}
