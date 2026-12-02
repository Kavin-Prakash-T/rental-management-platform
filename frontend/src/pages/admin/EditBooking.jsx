import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import Skeleton from "../../components/common/Skeleton.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import BookingForm from "../../components/bookings/BookingForm.jsx";
import bookingService from "../../services/bookingService.js";
import customerService from "../../services/customerService.js";
import productService from "../../services/productService.js";
import settingsService from "../../services/settingsService.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

export const EditBooking = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadEditData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [bookingRes, custRes, prodRes, settingsRes] = await Promise.all([
        bookingService.getBookingById(id),
        customerService.getCustomers({ limit: 100, sortBy: "name", sortOrder: "asc" }),
        productService.getProducts({ isActive: "true", limit: 100, sortBy: "name", sortOrder: "asc" }),
        settingsService.getSettings().catch(() => null),
      ]);
      setBooking(bookingRes.data || null);
      setCustomers(custRes.data?.customers || []);
      setProducts(prodRes.data?.products || []);
      setSettings(settingsRes?.data || null);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load booking for editing."));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let isMounted = true;

    Promise.all([
      bookingService.getBookingById(id),
      customerService.getCustomers({ limit: 100, sortBy: "name", sortOrder: "asc" }),
      productService.getProducts({ isActive: "true", limit: 100, sortBy: "name", sortOrder: "asc" }),
      settingsService.getSettings().catch(() => null),
    ])
      .then(([bookingRes, custRes, prodRes, settingsRes]) => {
        if (!isMounted) return;
        setError(null);
        setBooking(bookingRes.data || null);
        setCustomers(custRes.data?.customers || []);
        setProducts(prodRes.data?.products || []);
        setSettings(settingsRes?.data || null);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to load booking for editing."));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleUpdateBooking = async (payload) => {
    const res = await bookingService.updateBooking(id, payload);
    if (res.success && res.data) {
      toast.success(res.message || "Booking updated successfully.");
      navigate(`/admin/bookings/${id}`, { replace: true });
    }
  };

  const isLocked = booking && ["completed", "cancelled"].includes(booking.status);

  return (
    <div className="space-y-6">
      <PageHeader
        title={booking ? `Edit Booking ${booking.bookingNumber}` : "Edit Booking"}
        subtitle="Modify rental dates, equipment items, discounts, deposit, or transport"
        actions={
          <Button
            variant="outline"
            size="sm"
            icon={ArrowLeft}
            onClick={() => navigate(`/admin/bookings/${id}`)}
          >
            Back to Details
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-card p-6 rounded-xl border border-border space-y-4">
            <Skeleton count={6} height="h-12" />
          </div>
          <div className="bg-card p-6 rounded-xl border border-border space-y-4">
            <Skeleton count={5} height="h-8" />
          </div>
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load booking"
          message={error}
          onRetry={loadEditData}
        />
      ) : isLocked ? (
        <div className="bg-card rounded-xl border border-amber-200 p-6 flex items-start gap-3 text-sm text-amber-900">
          <AlertTriangle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <div className="space-y-2">
            <p className="font-semibold">
              Booking cannot be edited in &ldquo;{booking.status}&rdquo; status
            </p>
            <p className="text-xs text-text-secondary">
              Completed and cancelled bookings are locked to preserve inventory and financial audit integrity.
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate(`/admin/bookings/${id}`)}
            >
              Return to Booking Details
            </Button>
          </div>
        </div>
      ) : (
        <BookingForm
          initialBooking={booking}
          customers={customers}
          products={products}
          settings={settings}
          onSubmitBooking={handleUpdateBooking}
          onCancel={() => navigate(`/admin/bookings/${id}`)}
        />
      )}
    </div>
  );
};

export default EditBooking;
