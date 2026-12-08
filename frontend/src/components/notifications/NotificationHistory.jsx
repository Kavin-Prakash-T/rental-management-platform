import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Mail, RefreshCw, Send, Search, X } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../common/Button.jsx";
import Skeleton from "../common/Skeleton.jsx";
import ErrorState from "../common/ErrorState.jsx";
import Pagination from "../common/Pagination.jsx";
import NotificationStatus from "./NotificationStatus.jsx";
import RetryEmailButton from "./RetryEmailButton.jsx";
import notificationService, {
  NOTIFICATION_STATUS_OPTIONS,
  NOTIFICATION_TYPE_OPTIONS,
  getNotificationTypeLabel,
} from "../../services/notificationService.js";
import useDebounce from "../../hooks/useDebounce.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const buildEntityLink = (log) => {
  const type = log?.relatedEntity?.entityType;
  const id = log?.relatedEntity?.entityId;
  const meta = log?.metadata || {};

  if (type === "Booking" && id) {
    return {
      to: `/admin/bookings/${id}`,
      label: meta.bookingNumber || "Booking",
    };
  }
  if (type === "Invoice" && id) {
    return {
      to: `/admin/invoices/${id}`,
      label: meta.invoiceNumber || "Invoice",
    };
  }
  if (type === "Payment") {
    return {
      to: null,
      label: meta.paymentNumber || "Payment",
    };
  }
  return { to: null, label: null };
};

export const NotificationHistory = ({
  mode = "scoped",
  entityIds = [],
  recipientEmail = "",
  expectedTypes = [],
  refreshKey = 0,
  bookingId = null,
  canSendReturnReminder = false,
  title = "Customer Email Notifications",
  subtitle = "Delivery status for automated customer emails",
  showEntityLinks = false,
  emptyMessage = "No customer email notifications recorded yet.",
}) => {
  const entityIdsKey = entityIds.filter(Boolean).map(String).join(",");

  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSendingReminder, setIsSendingReminder] = useState(false);

  // Global mode filters & pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [searchEmail, setSearchEmail] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const debouncedEmail = useDebounce(searchEmail, 350);

  const loadLogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (mode === "global") {
        const res = await notificationService.getNotificationLogs({
          page,
          limit,
          status: statusFilter,
          notificationType: typeFilter,
          recipientEmail: debouncedEmail.trim(),
          startDate,
          endDate,
        });
        setLogs(res?.data?.logs || []);
        setPagination({
          total: res?.data?.pagination?.total || 0,
          totalPages: res?.data?.pagination?.totalPages || 1,
        });
      } else {
        const ids = entityIdsKey ? entityIdsKey.split(",") : [];
        const list = await notificationService.getEntityNotificationLogs({
          entityIds: ids,
          recipientEmail,
          limit: 100,
        });
        setLogs(list);
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load email notification logs."));
    } finally {
      setIsLoading(false);
    }
  }, [
    mode,
    page,
    limit,
    statusFilter,
    typeFilter,
    debouncedEmail,
    startDate,
    endDate,
    entityIdsKey,
    recipientEmail,
  ]);

  useEffect(() => {
    let isMounted = true;

    const request =
      mode === "global"
        ? notificationService
            .getNotificationLogs({
              page,
              limit,
              status: statusFilter,
              notificationType: typeFilter,
              recipientEmail: debouncedEmail.trim(),
              startDate,
              endDate,
            })
            .then((res) => {
              if (!isMounted) return;
              setLogs(res?.data?.logs || []);
              setPagination({
                total: res?.data?.pagination?.total || 0,
                totalPages: res?.data?.pagination?.totalPages || 1,
              });
              setError(null);
            })
        : notificationService
            .getEntityNotificationLogs({
              entityIds: entityIdsKey ? entityIdsKey.split(",") : [],
              recipientEmail,
              limit: 100,
            })
            .then((list) => {
              if (!isMounted) return;
              setLogs(list);
              setError(null);
            });

    request
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to load email notification logs."));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [
    mode,
    page,
    limit,
    statusFilter,
    typeFilter,
    debouncedEmail,
    startDate,
    endDate,
    entityIdsKey,
    recipientEmail,
    refreshKey,
  ]);

  const handleSendReturnReminder = async () => {
    if (!bookingId || isSendingReminder) return;
    setIsSendingReminder(true);
    try {
      const res = await notificationService.sendReturnReminder(bookingId);
      const outcome = res?.data;
      if (outcome?.success === false) {
        toast.error(
          outcome.error ||
            outcome.reason ||
            outcome.log?.errorDetails ||
            "Could not send return reminder email."
        );
      } else {
        toast.success("Return reminder email sent to customer.");
      }
      await loadLogs();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to send return reminder."));
    } finally {
      setIsSendingReminder(false);
    }
  };

  const resetFilters = () => {
    setStatusFilter("");
    setTypeFilter("");
    setSearchEmail("");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    statusFilter || typeFilter || searchEmail || startDate || endDate
  );

  // Build latest log per notification type for milestone badges
  const latestByType = {};
  for (const log of logs) {
    const existing = latestByType[log.notificationType];
    if (
      !existing ||
      new Date(log.lastAttemptAt || log.createdAt) >
        new Date(existing.lastAttemptAt || existing.createdAt)
    ) {
      latestByType[log.notificationType] = log;
    }
  }

  const displayedMilestones = [...expectedTypes];
  if (
    latestByType.overdue_rental_reminder &&
    !displayedMilestones.includes("overdue_rental_reminder")
  ) {
    displayedMilestones.push("overdue_rental_reminder");
  }

  const cleanEmail = (recipientEmail || "").trim();
  const hasValidCustomerEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-icon-bg text-primary flex items-center justify-center shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-text-primary truncate">
              {title}
            </h3>
            <p className="text-xs text-text-secondary truncate">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {bookingId && canSendReturnReminder && (
            <Button
              type="button"
              variant="outline"
              size="xs"
              icon={Send}
              isLoading={isSendingReminder}
              disabled={!hasValidCustomerEmail}
              title={
                hasValidCustomerEmail
                  ? "Send return reminder email to customer"
                  : "Customer email address is required to send reminder"
              }
              onClick={handleSendReturnReminder}
            >
              Send Return Reminder
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="xs"
            icon={RefreshCw}
            disabled={isLoading}
            onClick={loadLogs}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Global filter bar */}
      {mode === "global" && (
        <div className="px-6 py-3.5 bg-surface/60 border-b border-border flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchEmail}
              onChange={(e) => {
                setSearchEmail(e.target.value);
                setPage(1);
              }}
              placeholder="Search recipient email..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-card border border-border rounded-lg text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-primary"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by notification type"
            className="px-2.5 py-1.5 text-xs bg-card border border-border rounded-lg text-text-primary focus:outline-none focus:border-primary"
          >
            <option value="">All Email Types</option>
            {NOTIFICATION_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by delivery status"
            className="px-2.5 py-1.5 text-xs bg-card border border-border rounded-lg text-text-primary focus:outline-none focus:border-primary"
          >
            <option value="">All Statuses</option>
            {NOTIFICATION_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
            aria-label="From date"
            className="px-2.5 py-1.5 text-xs bg-card border border-border rounded-lg text-text-primary focus:outline-none focus:border-primary"
          />

          <input
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
            aria-label="To date"
            className="px-2.5 py-1.5 text-xs bg-card border border-border rounded-lg text-text-primary focus:outline-none focus:border-primary"
          />

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              icon={X}
              onClick={resetFilters}
            >
              Reset
            </Button>
          )}
        </div>
      )}

      {/* Milestone summary pills (scoped view) */}
      {displayedMilestones.length > 0 && !isLoading && !error && (
        <div className="px-6 py-3.5 bg-surface/40 border-b border-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {displayedMilestones.map((typeKey) => {
            const log = latestByType[typeKey];
            return (
              <div
                key={typeKey}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-card border border-border text-xs"
              >
                <NotificationStatus
                  notificationType={typeKey}
                  status={log ? log.status : "not_sent"}
                  attempts={log?.attempts}
                  errorDetails={log?.errorDetails}
                  showType
                  compact
                />
                {log?.status === "failed" && (
                  <RetryEmailButton
                    logId={log._id}
                    status={log.status}
                    label="Retry"
                    onSuccess={loadLogs}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Body */}
      {isLoading ? (
        <div className="p-6 space-y-3">
          <Skeleton count={3} height="h-10" />
        </div>
      ) : error ? (
        <div className="p-6">
          <ErrorState
            title="Unable to load email logs"
            message={error}
            onRetry={loadLogs}
          />
        </div>
      ) : logs.length === 0 ? (
        <div className="px-6 py-8 text-center text-xs text-text-secondary">
          {emptyMessage}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border bg-surface/50 text-text-secondary uppercase tracking-wider text-[11px]">
                <th className="py-2.5 px-4 font-semibold">Notification</th>
                <th className="py-2.5 px-4 font-semibold">Recipient</th>
                <th className="py-2.5 px-4 font-semibold">Subject</th>
                <th className="py-2.5 px-4 font-semibold">Delivery Status</th>
                <th className="py-2.5 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {logs.map((log) => {
                const entityLink = showEntityLinks ? buildEntityLink(log) : null;
                const isMissingEmail = log.recipientEmail === "invalid-email";

                return (
                  <tr key={log._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4 align-top">
                      <p className="font-semibold text-text-primary">
                        {getNotificationTypeLabel(log.notificationType)}
                      </p>
                      {entityLink?.label && (
                        <div className="mt-0.5">
                          {entityLink.to ? (
                            <Link
                              to={entityLink.to}
                              className="text-[11px] font-medium text-primary hover:underline"
                            >
                              {entityLink.label}
                            </Link>
                          ) : (
                            <span className="text-[11px] text-text-secondary">
                              {entityLink.label}
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 align-top">
                      {log.recipientName && (
                        <p className="font-medium text-text-primary">
                          {log.recipientName}
                        </p>
                      )}
                      <p
                        className={
                          isMissingEmail
                            ? "text-red-700 font-medium"
                            : "text-text-secondary"
                        }
                      >
                        {isMissingEmail
                          ? "Missing / invalid customer email"
                          : log.recipientEmail}
                      </p>
                    </td>

                    <td className="py-3 px-4 align-top max-w-xs">
                      <p className="text-text-primary line-clamp-2">
                        {log.subject}
                      </p>
                    </td>

                    <td className="py-3 px-4 align-top">
                      <NotificationStatus
                        status={log.status}
                        attempts={log.attempts}
                        lastAttemptAt={log.lastAttemptAt || log.createdAt}
                        errorDetails={log.errorDetails}
                      />
                    </td>

                    <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                      {log.status === "failed" ? (
                        <RetryEmailButton
                          logId={log._id}
                          status={log.status}
                          onSuccess={loadLogs}
                        />
                      ) : (
                        <span className="text-[11px] text-text-secondary">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {mode === "global" && !isLoading && !error && pagination.total > 0 && (
        <Pagination
          page={page}
          limit={limit}
          totalItems={pagination.total}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      )}
    </div>
  );
};

export default NotificationHistory;
