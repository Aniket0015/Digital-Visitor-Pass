const STATUS_CONFIG = {
  PENDING: { label: "Pending Approval", className: "badge-pending" },
  APPROVED: { label: "Approved", className: "badge-approved" },
  REJECTED: { label: "Rejected", className: "badge-rejected" },
  CHECKED_IN: { label: "On Campus", className: "badge-checked-in" },
  CHECKED_OUT: { label: "Checked Out", className: "badge-checked-out" },
};

const StatusBadge = ({ status }) => {
  const normalized = (status || "PENDING").toUpperCase();
  const config = STATUS_CONFIG[normalized] || {
    label: normalized,
    className: "badge-pending",
  };

  return <span className={`status-badge ${config.className}`}>{config.label}</span>;
};

export default StatusBadge;
