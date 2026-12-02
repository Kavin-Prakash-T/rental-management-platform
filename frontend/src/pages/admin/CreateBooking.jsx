import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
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

const generateIdempotencyKey = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `bkg-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export const CreateBooking = () => {
  const navigate = useNavigate();
  const idempotencyKeyRef = useRef(null);

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadFormDependencies = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [custRes, prodRes, settingsRes] = await Promise.all([
        customerService.getCustomers({ isActive: "true", limit: 100, sortBy: "name", sortOrder: "asc" }),
        productService.getProducts({ isActive: "true", limit: 100, sortBy: "name", sortOrder: "asc" }),
        settingsService.getSettings().catch(() => null),
      ]);
      setCustomers(custRes.data?.customers || []);
      setProducts(prodRes.data?.products || []);
      setSettings(settingsRes?.data || null);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load customers and equipment catalog."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    Promise.all([
      customerService.getCustomers({ isActive: "true", limit: 100, sortBy: "name", sortOrder: "asc" }),
      productService.getProducts({ isActive: "true", limit: 100, sortBy: "name", sortOrder: "asc" }),
      settingsService.getSettings().catch(() => null),
    ])
      .then(([custRes, prodRes, settingsRes]) => {
        if (!isMounted) return;
        setError(null);
        setCustomers(custRes.data?.customers || []);
        setProducts(prodRes.data?.products || []);
        setSettings(settingsRes?.data || null);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to load customers and equipment catalog."));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmitBooking = async (payload, shouldConfirm) => {
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = generateIdempotencyKey();
    }
    const res = await bookingService.createBooking(
      payload,
      idempotencyKeyRef.current
    );
    if (res.success && res.data?._id) {
      toast.success(
        shouldConfirm
          ? `Booking ${res.data.bookingNumber} confirmed and stock reserved!`
          : `Draft booking ${res.data.bookingNumber} created.`
      );
      navigate(`/admin/bookings/${res.data._id}`, { replace: true });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="New Rental Booking"
        subtitle="Select customer, rental dates, equipment quantities, and delivery options"
        actions={
          <Button
            variant="outline"
            size="sm"
            icon={ArrowLeft}
            onClick={() => navigate("/admin/bookings")}
          >
            Back to Bookings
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
          title="Unable to initialize booking form"
          message={error}
          onRetry={loadFormDependencies}
        />
      ) : (
        <BookingForm
          customers={customers}
          products={products}
          settings={settings}
          onSubmitBooking={handleSubmitBooking}
          onCancel={() => navigate("/admin/bookings")}
        />
      )}
    </div>
  );
};

export default CreateBooking;
