import { CheckCircle2, Clock, Truck, PackageCheck, XCircle, FileText } from "lucide-react";
import { formatDateTime } from "../../utils/formatDate.js";

export const BookingTimeline = ({ booking }) => {
  if (!booking) return null;

  const statusOrder = ["draft", "confirmed", "issued", "completed"];
  const currentIdx = statusOrder.indexOf(booking.status);
  const isCancelled = booking.status === "cancelled";

  const steps = [
    {
      key: "draft",
      title: "Booking Created",
      subtitle: formatDateTime(booking.createdAt),
      done: true,
      icon: FileText,
    },
    {
      key: "confirmed",
      title: "Confirmed & Stock Reserved",
      subtitle:
        currentIdx >= 1
          ? "Equipment units reserved for rental period"
          : isCancelled
          ? "Skipped (Cancelled)"
          : "Awaiting confirmation",
      done: currentIdx >= 1,
      icon: CheckCircle2,
    },
    {
      key: "issued",
      title: "Equipment Issued",
      subtitle: booking.actualStartDate
        ? `Dispatched on ${formatDateTime(booking.actualStartDate)}`
        : currentIdx >= 2
        ? "Issued to customer"
        : isCancelled
        ? "Cancelled"
        : "Pending dispatch",
      done: currentIdx >= 2,
      icon: Truck,
    },
    {
      key: "completed",
      title: "Returned & Completed",
      subtitle: booking.actualReturnDate
        ? `Returned on ${formatDateTime(booking.actualReturnDate)}`
        : isCancelled
        ? "Cancelled"
        : `Scheduled return: ${formatDateTime(booking.endDate)}`,
      done: currentIdx >= 3,
      icon: PackageCheck,
    },
  ];

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs p-6 space-y-4">
      <h3 className="text-base font-semibold text-text-primary">
        Rental Lifecycle Timeline
      </h3>

      {isCancelled && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-danger">
          <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Booking Cancelled</p>
            <p className="mt-0.5 text-red-700">
              {booking.cancellationReason?.trim()
                ? `Reason: ${booking.cancellationReason}`
                : "No cancellation reason recorded."}
            </p>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isLast = idx === steps.length - 1;

          return (
            <div key={step.key} className="flex items-start gap-3.5 relative">
              {!isLast && (
                <div
                  className={`absolute left-4 top-8 bottom-0 w-0.5 -mb-4 ${
                    step.done && steps[idx + 1]?.done
                      ? "bg-primary"
                      : "bg-slate-200"
                  }`}
                />
              )}

              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 border ${
                  step.done
                    ? "bg-icon-bg text-primary border-emerald-200"
                    : "bg-slate-100 text-slate-400 border-slate-200"
                }`}
              >
                {step.done ? (
                  <Icon className="w-4 h-4" />
                ) : (
                  <Clock className="w-4 h-4" />
                )}
              </div>

              <div className="pt-0.5 min-w-0">
                <p
                  className={`text-sm font-semibold ${
                    step.done ? "text-text-primary" : "text-text-secondary"
                  }`}
                >
                  {step.title}
                </p>
                <p className="text-xs text-text-secondary mt-0.5">
                  {step.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {Array.isArray(booking.returnLogs) && booking.returnLogs.length > 0 && (
        <div className="pt-4 border-t border-border space-y-2">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
            Return Check-In Logs ({booking.returnLogs.length})
          </p>
          {booking.returnLogs.map((log, idx) => (
            <div
              key={log._id || idx}
              className="p-3 rounded-lg bg-surface border border-border text-xs space-y-1"
            >
              <p className="font-semibold text-text-primary">
                {formatDateTime(log.returnDate)}
              </p>
              <p className="text-text-secondary">
                {(log.items || [])
                  .map((it) => `${it.quantity} unit(s) (${it.condition})`)
                  .join(", ")}
              </p>
              {log.notes && (
                <p className="text-text-secondary italic">{log.notes}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookingTimeline;
