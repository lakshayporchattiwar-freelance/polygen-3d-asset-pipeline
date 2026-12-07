export default function DemoBadge() {
  if (!import.meta.env.DEV) return null;

  return (
    <span className="ui-demo-badge" role="status">
      DEMO DATA
    </span>
  );
}
