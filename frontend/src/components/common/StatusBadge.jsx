export const StatusBadge = ({ status, className = "" }) => {
  if (!status) return null;

  const normalized = String(status).toLowerCase().trim();

  const badgeConfig = {
    // Rental / Booking statuses
    draft: { label: "Draft", bg: "bg-slate-100", text: "text-slate-700", border: "border-slate-200" },
    confirmed: { label: "Confirmed", bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
    issued: { label: "Issued", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
    completed: { label: "Completed", bg: "bg-slate-100", text: "text-slate-600", border: "border-slate-300" },
    cancelled: { label: "Cancelled", bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
    overdue: { label: "Overdue", bg: "bg-red-100", text: "text-red-800", border: "border-red-300" },

    // Payment statuses
    pending: { label: "Pending", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
    partially_paid: { label: "Partially Paid", bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200" },
    paid: { label: "Paid", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
    verified: { label: "Verified", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
    unverified: { label: "Unverified", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
    rejected: { label: "Rejected", bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
    refunded: { label: "Refunded", bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" },
    reversed: { label: "Reversed", bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" },

    // Maintenance & Transport statuses
    scheduled: { label: "Scheduled", bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
    in_progress: { label: "In Progress", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
    in_transit: { label: "In Transit", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
    collected: { label: "Collected", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
    paid_to_provider: { label: "Paid to Provider", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
    shop_collected: { label: "Shop Collected", bg: "bg-slate-100", text: "text-slate-700", border: "border-slate-200" },
    customer_direct: { label: "Customer Direct", bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },

    // Notification statuses
    sent: { label: "Sent", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
    failed: { label: "Failed", bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
    skipped: { label: "Skipped", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },

    // Inventory & Product statuses
    active: { label: "Active", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
    inactive: { label: "Inactive", bg: "bg-slate-100", text: "text-slate-600", border: "border-slate-200" },
    voided: { label: "Voided", bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
    available: { label: "Available", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
    reserved: { label: "Reserved", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
    maintenance: { label: "Maintenance", bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
    damaged: { label: "Damaged", bg: "bg-red-100", text: "text-red-800", border: "border-red-300" },
  };

  const current = badgeConfig[normalized] || {
    label: status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, " "),
    bg: "bg-slate-100",
    text: "text-slate-700",
    border: "border-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${current.bg} ${current.text} ${current.border} ${className}`}
    >
      {current.label}
    </span>
  );
};

export default StatusBadge;
