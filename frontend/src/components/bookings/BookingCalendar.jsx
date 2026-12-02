import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import Button from "../common/Button.jsx";
import Skeleton from "../common/Skeleton.jsx";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const STATUS_CHIP_COLORS = {
  draft: "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100",
  issued: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100",
  completed: "bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200",
};

export const BookingCalendar = ({
  currentMonthDate,
  bookings = [],
  isLoading = false,
  onPrevMonth,
  onNextMonth,
  onToday,
}) => {
  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();

  const monthLabel = currentMonthDate.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1);
    const startWeekday = firstDayOfMonth.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];

    for (let i = 0; i < startWeekday; i++) {
      cells.push({ date: null, dayNumber: null });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({
        date: new Date(year, month, day),
        dayNumber: day,
      });
    }

    while (cells.length % 7 !== 0) {
      cells.push({ date: null, dayNumber: null });
    }

    return cells;
  }, [year, month]);

  const today = new Date();
  const isSameDay = (d1, d2) =>
    d1 &&
    d2 &&
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();

  const getBookingsForDate = (dayDate) => {
    if (!dayDate) return [];
    const dayStart = new Date(
      dayDate.getFullYear(),
      dayDate.getMonth(),
      dayDate.getDate(),
      0,
      0,
      0,
      0
    ).getTime();
    const dayEnd = new Date(
      dayDate.getFullYear(),
      dayDate.getMonth(),
      dayDate.getDate(),
      23,
      59,
      59,
      999
    ).getTime();

    return bookings.filter((b) => {
      const bStart = new Date(b.startDate).getTime();
      const bEnd = new Date(b.endDate).getTime();
      return bStart <= dayEnd && bEnd >= dayStart;
    });
  };

  return (
    <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-icon-bg text-primary flex items-center justify-center shrink-0">
            <CalendarIcon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-text-primary">{monthLabel}</h3>
            <p className="text-xs text-text-secondary">
              {bookings.length} non-cancelled booking{bookings.length === 1 ? "" : "s"} overlapping this month
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 mr-2 text-[11px] text-text-secondary">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-200 border border-slate-300" />
              Draft
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-blue-100 border border-blue-300" />
              Confirmed
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-100 border border-emerald-300" />
              Issued
            </span>
          </div>

          <Button variant="outline" size="sm" onClick={onToday}>
            Today
          </Button>
          <button
            type="button"
            onClick={onPrevMonth}
            className="p-1.5 rounded-lg border border-border hover:bg-slate-50 text-text-primary transition-colors cursor-pointer"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onNextMonth}
            className="p-1.5 rounded-lg border border-border hover:bg-slate-50 text-text-primary transition-colors cursor-pointer"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="p-6 space-y-3">
          <Skeleton count={6} height="h-16" />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="min-w-175">
            <div className="grid grid-cols-7 bg-slate-50 border-b border-border">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="py-2.5 px-3 text-xs font-semibold text-text-secondary uppercase tracking-wider text-center"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 divide-x divide-y divide-border">
              {calendarDays.map((cell, idx) => {
                const dayBookings = getBookingsForDate(cell.date);
                const isToday = isSameDay(cell.date, today);

                return (
                  <div
                    key={idx}
                    className={`min-h-28 p-2 flex flex-col gap-1 ${
                      cell.date ? "bg-card" : "bg-slate-50/60"
                    }`}
                  >
                    {cell.dayNumber && (
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full ${
                            isToday
                              ? "bg-primary text-white"
                              : "text-text-primary"
                          }`}
                        >
                          {cell.dayNumber}
                        </span>
                        {dayBookings.length > 0 && (
                          <span className="text-[10px] font-medium text-text-secondary">
                            {dayBookings.length}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="space-y-1 overflow-y-auto max-h-24">
                      {dayBookings.map((b) => (
                        <Link
                          key={b._id}
                          to={`/admin/bookings/${b._id}`}
                          className={`block px-2 py-1 rounded border text-[11px] font-medium truncate transition-colors ${
                            STATUS_CHIP_COLORS[b.status] || STATUS_CHIP_COLORS.draft
                          }`}
                          title={`${b.bookingNumber} — ${b.customer?.name || "Customer"} (${b.status})`}
                        >
                          <span className="font-mono font-semibold">
                            {b.bookingNumber}
                          </span>{" "}
                          {b.customer?.name ? `• ${b.customer.name}` : ""}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingCalendar;
