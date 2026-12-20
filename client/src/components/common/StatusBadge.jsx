
export default function StatusBadge({ status }) {
  const statusClasses = {
    pending: "bg-warning text-dark",
    approved: "bg-success",
    rejected: "bg-danger",
    completed: "bg-primary",
  };

  const badgeClass = statusClasses[status] || "bg-secondary";

  return (
    <span className={`badge ${badgeClass}`}>
      {status
        ? status.charAt(0).toUpperCase() + status.slice(1)
        : "Unknown"}
    </span>
  );
}
