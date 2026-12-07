const statusLabels = {
  completed: "Completed",
  processing: "Processing",
  queued: "Queued",
  failed: "Failed",
};

export default function StatusChip({ status = "queued" }) {
  const safeStatus = statusLabels[status] ? status : "queued";

  return (
    <span className={`ui-status ui-status--${safeStatus}`}>
      <span className="ui-status__dot" aria-hidden="true" />
      {statusLabels[safeStatus]}
    </span>
  );
}
