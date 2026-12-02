import { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Plus, RefreshCw, List } from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import BookingCalendar from "../../components/bookings/BookingCalendar.jsx";
import bookingService from "../../services/bookingService.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const getMonthRange = (monthDate) => {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const start = new Date(year, month, 1, 0, 0, 0, 0);
  const end = new Date(year, month + 1, 0, 23, 59, 59, 999);
  return {
    startDate: start.toISOString(),
    endDate: end.toISOString(),
  };
};

export const Calendar = () => {
  const navigate = useNavigate();
  const [currentMonthDate, setCurrentMonthDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchCalendar = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const range = getMonthRange(currentMonthDate);
        const res = await bookingService.getBookingCalendar(range);
        setBookings(res.data || []);
      } catch (err) {
        const msg = extractErrorMessage(err, "Failed to load booking calendar.");
        setError(msg);
        if (silent) toast.error(msg);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [currentMonthDate]
  );

  useEffect(() => {
    let isMounted = true;
    const range = getMonthRange(currentMonthDate);

    bookingService
      .getBookingCalendar(range)
      .then((res) => {
        if (!isMounted) return;
        setError(null);
        setBookings(res.data || []);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to load booking calendar."));
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [currentMonthDate]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Booking Calendar"
        subtitle="Visual schedule of active, confirmed, and draft equipment rentals"
        actions={
          <>
            <Link
              to="/admin/bookings"
              className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-slate-50 text-xs font-medium text-text-primary transition-colors"
            >
              <List className="w-4 h-4 text-text-secondary" />
              Bookings List
            </Link>

            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={() => fetchCalendar({ silent: true })}
              disabled={isLoading || isRefreshing}
              className={isRefreshing ? "[&_svg]:animate-spin" : ""}
            >
              Refresh
            </Button>

            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => navigate("/admin/bookings/new")}
            >
              New Booking
            </Button>
          </>
        }
      />

      {error ? (
        <ErrorState
          title="Unable to load booking calendar"
          message={error}
          onRetry={() => fetchCalendar()}
        />
      ) : (
        <BookingCalendar
          currentMonthDate={currentMonthDate}
          bookings={bookings}
          isLoading={isLoading}
          onPrevMonth={() =>
            setCurrentMonthDate(
              (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
            )
          }
          onNextMonth={() =>
            setCurrentMonthDate(
              (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
            )
          }
          onToday={() => {
            const now = new Date();
            setCurrentMonthDate(new Date(now.getFullYear(), now.getMonth(), 1));
          }}
        />
      )}
    </div>
  );
};

export default Calendar;
