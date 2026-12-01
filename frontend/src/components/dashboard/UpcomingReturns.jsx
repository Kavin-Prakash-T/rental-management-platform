import { useState } from "react";
import { CalendarClock, AlertOctagon, Phone } from "lucide-react";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import { formatDate, formatDateTime } from "../../utils/formatDate.js";

export const UpcomingReturns = ({
  upcomingReturns = [],
  overdueRentals = [],
  isLoading = false,
}) => {
  const [activeTab, setActiveTab] = useState(
    overdueRentals.length > 0 ? "overdue" : "upcoming"
  );

  const displayList = activeTab === "overdue" ? overdueRentals : upcomingReturns;

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs p-6 flex flex-col h-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-semibold text-text-primary">
            Returns & Overdue Watch
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Issued rentals awaiting equipment check-in
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-border self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("upcoming")}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              activeTab === "upcoming"
                ? "bg-card text-text-primary shadow-2xs"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Upcoming ({upcomingReturns.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("overdue")}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === "overdue"
                ? "bg-card text-danger shadow-2xs"
                : overdueRentals.length > 0
                ? "text-danger hover:text-red-700"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Overdue ({overdueRentals.length})
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton count={4} height="h-16" />
        </div>
      ) : displayList.length === 0 ? (
        <EmptyState
          icon={activeTab === "overdue" ? AlertOctagon : CalendarClock}
          title={
            activeTab === "overdue"
              ? "No overdue rentals"
              : "No upcoming returns"
          }
          description={
            activeTab === "overdue"
              ? "All issued equipment is currently within its scheduled return period."
              : "No active issued rentals are scheduled for return."
          }
          className="flex-1"
        />
      ) : (
        <div className="divide-y divide-border overflow-y-auto max-h-96 pr-1">
          {displayList.map((item) => {
            const totalQty = Array.isArray(item.items)
              ? item.items.reduce((sum, i) => sum + (i.quantity || 0), 0)
              : 0;

            return (
              <div
                key={item._id}
                className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-semibold text-text-primary">
                      {item.bookingNumber}
                    </span>
                    <StatusBadge
                      status={activeTab === "overdue" ? "overdue" : "issued"}
                    />
                  </div>

                  <p className="text-sm font-medium text-text-primary truncate">
                    {item.customer?.name || "Unknown Customer"}
                  </p>

                  <div className="flex items-center gap-3 text-xs text-text-secondary flex-wrap">
                    {item.customer?.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {item.customer.phone}
                      </span>
                    )}
                    <span>{totalQty} units</span>
                  </div>
                </div>

                <div className="text-right shrink-0 space-y-1">
                  <p
                    className={`text-xs font-semibold ${
                      activeTab === "overdue" ? "text-danger" : "text-text-primary"
                    }`}
                  >
                    Due: {formatDate(item.endDate)}
                  </p>
                  {activeTab === "overdue" ? (
                    <p className="text-[11px] font-medium text-danger">
                      {item.overdueDays > 0
                        ? `${item.overdueDays}d ${item.overdueHours % 24}h overdue`
                        : `${item.overdueHours || 1}h overdue`}
                    </p>
                  ) : (
                    <p className="text-[11px] text-text-secondary">
                      {formatDateTime(item.endDate, "hh:mm a")}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UpcomingReturns;
