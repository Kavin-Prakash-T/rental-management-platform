import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  Ban,
  RotateCw,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  StickyNote,
} from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import Skeleton from "../../components/common/Skeleton.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import Modal from "../../components/common/Modal.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import CustomerForm from "../../components/customers/CustomerForm.jsx";
import CustomerHistory from "../../components/customers/CustomerHistory.jsx";
import NotificationHistory from "../../components/notifications/NotificationHistory.jsx";
import customerService from "../../services/customerService.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";
import { formatDate } from "../../utils/formatDate.js";

export const CustomerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [analyticsSummary, setAnalyticsSummary] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState(null);
  const [historyError, setHistoryError] = useState(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);

  const fetchCustomerAndHistory = useCallback(async () => {
    setIsLoading(true);
    setHistoryLoading(true);
    setError(null);
    setHistoryError(null);

    try {
      const custRes = await customerService.getCustomerById(id);
      const custData = custRes.data || null;
      setCustomer(custData);
      setIsLoading(false);

      if (custData) {
        try {
          const [bookingsRes, analyticsRes] = await Promise.all([
            customerService.getCustomerBookings(id, { limit: 50 }),
            customerService.getCustomerAnalytics(custData.phone),
          ]);

          const fetchedBookings = bookingsRes.data?.bookings || [];
          setBookings(fetchedBookings);

          const matchedAnalytics = (analyticsRes.data?.customers || []).find(
            (c) => String(c.customerId) === String(id)
          );
          setAnalyticsSummary(matchedAnalytics || null);

          if (fetchedBookings.length > 0) {
            const paymentResponses = await Promise.all(
              fetchedBookings.slice(0, 10).map((b) =>
                customerService.getBookingPayments(b._id).catch(() => null)
              )
            );
            const allPayments = paymentResponses
              .filter(Boolean)
              .flatMap((r) => r.data?.payments || [])
              .sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate));
            setPayments(allPayments);
          } else {
            setPayments([]);
          }
        } catch (histErr) {
          setHistoryError(
            extractErrorMessage(histErr, "Could not load rental & payment history.")
          );
        } finally {
          setHistoryLoading(false);
        }
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load customer profile."));
      setIsLoading(false);
      setHistoryLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let isMounted = true;

    customerService
      .getCustomerById(id)
      .then(async (custRes) => {
        if (!isMounted) return;
        const custData = custRes.data || null;
        setCustomer(custData);
        setIsLoading(false);

        if (!custData) {
          setHistoryLoading(false);
          return;
        }

        try {
          const [bookingsRes, analyticsRes] = await Promise.all([
            customerService.getCustomerBookings(id, { limit: 50 }),
            customerService.getCustomerAnalytics(custData.phone),
          ]);

          if (!isMounted) return;

          const fetchedBookings = bookingsRes.data?.bookings || [];
          setBookings(fetchedBookings);

          const matchedAnalytics = (analyticsRes.data?.customers || []).find(
            (c) => String(c.customerId) === String(id)
          );
          setAnalyticsSummary(matchedAnalytics || null);

          if (fetchedBookings.length > 0) {
            const paymentResponses = await Promise.all(
              fetchedBookings.slice(0, 10).map((b) =>
                customerService.getBookingPayments(b._id).catch(() => null)
              )
            );
            if (!isMounted) return;
            const allPayments = paymentResponses
              .filter(Boolean)
              .flatMap((r) => r.data?.payments || [])
              .sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate));
            setPayments(allPayments);
          } else {
            setPayments([]);
          }
        } catch (histErr) {
          if (!isMounted) return;
          setHistoryError(
            extractErrorMessage(histErr, "Could not load rental & payment history.")
          );
        } finally {
          if (isMounted) setHistoryLoading(false);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to load customer profile."));
        setIsLoading(false);
        setHistoryLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    const res = await customerService.updateCustomer(id, payload);
    if (res.success && res.data) {
      setCustomer(res.data);
      toast.success(res.message || "Customer updated successfully.");
      setEditModalOpen(false);
    }
  };

  const handleConfirmDeactivate = async () => {
    setIsDeactivating(true);
    try {
      const res = await customerService.deactivateCustomer(id);
      if (res.success && res.data) {
        setCustomer(res.data);
        toast.success(res.message || "Customer deactivated successfully.");
        setDeactivateOpen(false);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to deactivate customer."));
    } finally {
      setIsDeactivating(false);
    }
  };

  const handleReactivate = async () => {
    try {
      const res = await customerService.updateCustomer(id, { isActive: true });
      if (res.success && res.data) {
        setCustomer(res.data);
        toast.success("Customer reactivated successfully.");
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to reactivate customer."));
    }
  };

  const fullAddress = customer?.address
    ? [
        customer.address.street,
        customer.address.city,
        customer.address.state,
        customer.address.pincode,
      ]
        .filter((part) => part && part.trim())
        .join(", ")
    : "";

  return (
    <div className="space-y-6">
      <PageHeader
        title={customer ? customer.name : "Customer Profile"}
        subtitle="View contact details, rental history, and verified balance overview"
        breadcrumbs={
          <div className="flex items-center gap-1.5">
            <Link to="/admin/customers" className="hover:text-text-primary transition-colors">
              Customers
            </Link>
            <span>/</span>
            <span className="text-text-primary font-medium">
              {customer?.name || "Profile"}
            </span>
          </div>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={ArrowLeft}
              onClick={() => navigate("/admin/customers")}
            >
              Back to Customers
            </Button>

            {customer && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  icon={Pencil}
                  onClick={() => setEditModalOpen(true)}
                >
                  Edit
                </Button>

                {customer.isActive ? (
                  <Button
                    variant="danger"
                    size="sm"
                    icon={Ban}
                    onClick={() => setDeactivateOpen(true)}
                  >
                    Deactivate
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    icon={RotateCw}
                    onClick={handleReactivate}
                  >
                    Reactivate
                  </Button>
                )}
              </>
            )}
          </>
        }
      />

      {isLoading ? (
        <div className="bg-card p-6 rounded-xl border border-border space-y-4">
          <Skeleton height="h-8" width="w-1/3" />
          <Skeleton count={3} height="h-4" />
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load customer profile"
          message={error}
          onRetry={fetchCustomerAndHistory}
        />
      ) : (
        <>
          <div className="bg-card rounded-xl border border-border shadow-2xs p-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-border">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-icon-bg text-primary flex items-center justify-center shrink-0">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-xl font-bold text-text-primary">
                      {customer.name}
                    </h2>
                    <StatusBadge status={customer.isActive ? "active" : "inactive"} />
                  </div>
                  <div className="flex items-center gap-4 text-xs text-text-secondary mt-1.5 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 text-text-primary font-medium">
                      <Phone className="w-3.5 h-3.5 text-primary" />
                      {customer.phone}
                    </span>
                    {customer.email && (
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-text-secondary" />
                        {customer.email}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="text-left sm:text-right text-xs text-text-secondary space-y-1">
                <p className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Customer Since: {formatDate(customer.createdAt)}
                </p>
                <p>Last Updated: {formatDate(customer.updatedAt)}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  <MapPin className="w-3.5 h-3.5 text-primary" />
                  <span>Billing & Event Address</span>
                </div>
                <p className="text-sm text-text-primary leading-relaxed">
                  {fullAddress || "No address recorded."}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  <StickyNote className="w-3.5 h-3.5 text-primary" />
                  <span>Internal Notes</span>
                </div>
                <p className="text-sm text-text-primary leading-relaxed">
                  {customer.notes?.trim() || "No internal notes."}
                </p>
              </div>
            </div>
          </div>

          <CustomerHistory
            bookings={bookings}
            payments={payments}
            analyticsSummary={analyticsSummary}
            isLoading={historyLoading}
            error={historyError}
            onRetry={fetchCustomerAndHistory}
          />

          {!historyLoading && (
            <NotificationHistory
              mode="scoped"
              entityIds={[
                ...bookings.map((b) => b._id),
                ...payments.map((p) => p._id),
              ]}
              recipientEmail={customer.email || ""}
              showEntityLinks
              title="Customer Email Notification History"
              subtitle="Status of automated booking, invoice, payment receipt, and reminder emails"
              emptyMessage={
                customer.email
                  ? "No email notifications have been logged for this customer yet."
                  : "This customer does not have an email address on file."
              }
            />
          )}
        </>
      )}

      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Customer Profile"
        description="Update contact information, address, or account status."
        maxWidth="max-w-2xl"
      >
        <CustomerForm
          initialCustomer={customer}
          onSubmitCustomer={handleUpdate}
          onCancel={() => setEditModalOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        isOpen={deactivateOpen}
        onClose={() => setDeactivateOpen(false)}
        onConfirm={handleConfirmDeactivate}
        title="Deactivate Customer"
        message={
          customer
            ? `Are you sure you want to deactivate '${customer.name}'? All existing bookings and payment history will be kept intact.`
            : ""
        }
        confirmText="Deactivate Customer"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeactivating}
      />
    </div>
  );
};

export default CustomerDetails;
