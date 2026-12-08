import { AlertCircle, CheckCircle2, Clock, MinusCircle } from "lucide-react";
import { getNotificationTypeLabel } from "../../services/notificationService.js";
import { formatDateTime } from "../../utils/formatDate.js";

const STATUS_STYLE = {
  sent: {
    label: "Sent",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
    Icon: CheckCircle2,
  },
  failed: {
    label: "Failed",
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-200",
    Icon: AlertCircle,
  },
  skipped: {
    label: "Skipped",
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    Icon: MinusCircle,
  },
  not_sent: {
    label: "Not sent",
    bg: "bg-slate-100",
    text: "text-slate-600",
    border: "border-slate-200",
    Icon: Clock,
  },
};

export const NotificationStatus = ({
  status = "not_sent",
  notificationType,
  attempts,
  lastAttemptAt,
  errorDetails,
  showType = false,
  compact = false,
}) => {
  const normalized = String(status || "not_sent").toLowerCase();
  const cfg = STATUS_STYLE[normalized] || STATUS_STYLE.not_sent;
  const Icon = cfg.Icon;

  return (
    <div className="inline-flex flex-col gap-1 max-w-full">
      <div className="inline-flex items-center gap-1.5 flex-wrap">
        {showType && notificationType && (
          <span className="text-xs font-medium text-text-primary">
            {getNotificationTypeLabel(notificationType)}
          </span>
        )}
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${cfg.bg} ${cfg.text} ${cfg.border}`}
          title={errorDetails || undefined}
        >
          <Icon className="w-3 h-3 shrink-0" />
          <span>{cfg.label}</span>
          {!compact && attempts > 1 && (
            <span className="opacity-75">({attempts}x)</span>
          )}
        </span>
      </div>

      {!compact && normalized === "failed" && errorDetails && (
        <p className="text-[11px] text-red-700 leading-snug break-words">
          {errorDetails}
        </p>
      )}

      {!compact && lastAttemptAt && (
        <p className="text-[11px] text-text-secondary">
          {formatDateTime(lastAttemptAt)}
        </p>
      )}
    </div>
  );
};

export default NotificationStatus;
