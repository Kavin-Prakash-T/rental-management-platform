import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Eye,
  Download,
  XCircle,
  User,
  Phone,
  Mail,
  Building2,
  Calendar,
  StickyNote,
  CreditCard,
} from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import Skeleton from "../../components/common/Skeleton.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import Modal from "../../components/common/Modal.jsx";
import Textarea from "../../components/common/Textarea.jsx";
import InvoiceSummary from "../../components/invoices/InvoiceSummary.jsx";
import PaymentQRCode from "../../components/invoices/PaymentQRCode.jsx";
import InvoicePreview from "../../components/invoices/InvoicePreview.jsx";
import PaymentSummary from "../../components/payments/PaymentSummary.jsx";
import PaymentHistory from "../../components/payments/PaymentHistory.jsx";
import PaymentForm from "../../components/payments/PaymentForm.jsx";
import RefundModal from "../../components/payments/RefundModal.jsx";
import NotificationHistory from "../../components/notifications/NotificationHistory.jsx";
import invoiceService from "../../services/invoiceService.js";
import paymentService from "../../services/paymentService.js";
import { downloadBlobFile } from "../../utils/downloadFile.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDate, formatDateTime } from "../../utils/formatDate.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const formatAddress = (addr) => {
  if (!addr) return "";
  return [addr.street, addr.city, addr.state, addr.pincode, addr.country]
    .filter(Boolean)
    .join(", ");
};

export const InvoiceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [invoice, setInvoice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  const [payments, setPayments] = useState([]);
  const [paymentSummaryData, setPaymentSummaryData] = useState(null);
  const [paymentsLoading, setPaymentsLoading] = useState(true);

  const [paymentFormOpen, setPaymentFormOpen] = useState(false);
  const [refundTarget, setRefundTarget] = useState(null);
  const [reverseTarget, setReverseTarget] = useState(null);
  const [reverseReason, setReverseReason] = useState("");
  const [isReversing, setIsReversing] = useState(false);
  const [notificationRefreshKey, setNotificationRefreshKey] = useState(0);

  const fetchInvoice = useCallback(async () => {
    setIsLoading(true);
    setPaymentsLoading(true);
    setError(null);
    try {
      const [invRes, payRes] = await Promise.all([
        invoiceService.getInvoiceById(id),
        paymentService.getPaymentsByInvoice(id).catch(() => null),
      ]);
      setInvoice(invRes.data || null);
      setPayments(payRes?.data?.payments || []);
      setPaymentSummaryData(payRes?.data?.summary || null);
      setNotificationRefreshKey((k) => k + 1);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load invoice details."));
    } finally {
      setIsLoading(false);
      setPaymentsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      invoiceService.getInvoiceById(id),
      paymentService.getPaymentsByInvoice(id).catch(() => null),
    ])
      .then(([invRes, payRes]) => {
        if (!isMounted) return;
        setError(null);
        setInvoice(invRes.data || null);
        setPayments(payRes?.data?.payments || []);
        setPaymentSummaryData(payRes?.data?.summary || null);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to load invoice details."));
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
          setPaymentsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleDownloadPdf = async () => {
    if (!invoice) return;
    setIsDownloading(true);
    try {
      const blob = await invoiceService.getInvoicePdfBlob(invoice._id);
      downloadBlobFile(blob, `Invoice-${invoice.invoiceNumber}.pdf`);
      toast.success(`Downloaded Invoice-${invoice.invoiceNumber}.pdf`);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to download PDF invoice."));
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    setIsCancelling(true);
    try {
      const res = await invoiceService.cancelInvoice(id, cancelReason);
      toast.success(res.message || "Invoice cancelled.");
      setCancelOpen(false);
      setCancelReason("");
      await fetchInvoice();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to cancel invoice."));
    } finally {
      setIsCancelling(false);
    }
  };

  const handleReverseSubmit = async (e) => {
    e.preventDefault();
    if (!reverseTarget || isReversing) return;
    setIsReversing(true);
    try {
      const res = await paymentService.reversePayment(reverseTarget._id, {
        ...(reverseReason.trim() ? { reason: reverseReason.trim() } : {}),
      });
      toast.success(res.message || "Payment reversed and balance updated.");
      setReverseTarget(null);
      setReverseReason("");
      await fetchInvoice();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to reverse payment."));
    } finally {
      setIsReversing(false);
    }
  };

  const canRecordPayment =
    invoice &&
    invoice.status !== "cancelled" &&
    (invoice.pricing?.outstandingBalance || 0) > 0;
  const canCancel = invoice && invoice.status !== "cancelled";

  return (
    <div className="space-y-6">
      <PageHeader
        title={invoice ? `Invoice ${invoice.invoiceNumber}` : "Invoice Details"}
        subtitle={
          invoice
            ? `Issued on ${formatDate(invoice.createdAt)} · Tax invoice compiled from rental booking`
            : "Inspect itemized charges, deposit, payment balance, UPI QR code, and PDF bill"
        }
        badge={invoice && <StatusBadge status={invoice.status} />}
        breadcrumbs={
          <div className="flex items-center gap-1.5">
            <Link to="/admin/invoices" className="hover:text-text-primary transition-colors">
              Invoices
            </Link>
            <span>/</span>
            <span className="text-text-primary font-medium">
              {invoice?.invoiceNumber || "Details"}
            </span>
          </div>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={ArrowLeft}
              onClick={() => navigate("/admin/invoices")}
            >
              Back to Invoices
            </Button>

            {invoice && (
              <>
                {canRecordPayment && (
                  <Button
                    variant="primary"
                    size="sm"
                    icon={CreditCard}
                    onClick={() => setPaymentFormOpen(true)}
                  >
                    Record Payment
                  </Button>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  icon={Eye}
                  onClick={() => setPreviewOpen(true)}
                >
                  Preview PDF
                </Button>

                <Button
                  variant={canRecordPayment ? "outline" : "primary"}
                  size="sm"
                  icon={Download}
                  isLoading={isDownloading}
                  onClick={handleDownloadPdf}
                >
                  Download PDF
                </Button>
              </>
            )}

            {canCancel && (
              <Button
                variant="danger"
                size="sm"
                icon={XCircle}
                onClick={() => {
                  setCancelReason("");
                  setCancelOpen(true);
                }}
              >
                Cancel Invoice
              </Button>
            )}
          </>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-card p-6 rounded-xl border border-border space-y-4">
            <Skeleton count={7} height="h-10" />
          </div>
          <div className="bg-card p-6 rounded-xl border border-border space-y-4">
            <Skeleton count={5} height="h-12" />
          </div>
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load invoice details"
          message={error}
          onRetry={fetchInvoice}
        />
      ) : invoice ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-6">
            {/* Parties & Rental Period */}
            <div className="bg-card rounded-xl border border-border shadow-2xs p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1.5 text-xs">
                <p className="font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-primary" />
                  Billed To
                </p>
                <p className="text-sm font-bold text-text-primary">
                  {invoice.customer?.name}
                </p>
                {invoice.customer?.phone && (
                  <p className="text-text-secondary flex items-center gap-1.5">
                    <Phone className="w-3 h-3" />
                    {invoice.customer.phone}
                  </p>
                )}
                {invoice.customer?.email && (
                  <p className="text-text-secondary flex items-center gap-1.5">
                    <Mail className="w-3 h-3" />
                    {invoice.customer.email}
                  </p>
                )}
                {formatAddress(invoice.customer?.address) && (
                  <p className="text-text-secondary leading-relaxed pt-0.5">
                    {formatAddress(invoice.customer.address)}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 text-xs">
                <p className="font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-primary" />
                  Issuer Details
                </p>
                <p className="text-sm font-bold text-text-primary">
                  {invoice.businessDetails?.name || "RentSphere"}
                </p>
                {invoice.businessDetails?.gstin && (
                  <p className="text-text-secondary font-mono">
                    GSTIN: {invoice.businessDetails.gstin}
                  </p>
                )}
                {formatAddress(invoice.businessDetails?.address) && (
                  <p className="text-text-secondary leading-relaxed">
                    {formatAddress(invoice.businessDetails.address)}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 text-xs">
                <p className="font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                  Booking & Period
                </p>
                {invoice.booking ? (
                  <Link
                    to={`/admin/bookings/${invoice.booking._id || invoice.booking}`}
                    className="text-sm font-bold text-primary hover:underline block"
                  >
                    {invoice.booking.bookingNumber || "View Linked Booking"}
                  </Link>
                ) : null}
                <p className="text-text-primary">
                  <strong>Start:</strong> {formatDateTime(invoice.rentalPeriod?.startDate)}
                </p>
                <p className="text-text-primary">
                  <strong>End:</strong> {formatDateTime(invoice.rentalPeriod?.endDate)}
                </p>
                <p className="text-text-secondary capitalize">
                  {invoice.rentalPeriod?.duration || 1}{" "}
                  {invoice.rentalPeriod?.rentalType === "hourly" ? "hr(s)" : "day(s)"}
                </p>
              </div>
            </div>

            {invoice.status === "cancelled" && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-danger space-y-1">
                <p className="font-semibold">This invoice has been cancelled</p>
                <p className="text-red-700">
                  {invoice.cancellationReason
                    ? `Reason: ${invoice.cancellationReason}`
                    : "A replacement invoice can be generated from the linked booking."}
                </p>
              </div>
            )}

            <InvoiceSummary invoice={invoice} />

            <div className="space-y-4">
              <PaymentSummary
                totalPayable={
                  paymentSummaryData?.totalInvoiceAmount ??
                  invoice.pricing?.totalInvoiceAmount ??
                  0
                }
                amountCollected={
                  paymentSummaryData?.totalPaid ??
                  invoice.pricing?.totalPaid ??
                  0
                }
                outstandingBalance={
                  paymentSummaryData?.outstandingBalance ??
                  invoice.pricing?.outstandingBalance ??
                  0
                }
                refundableDeposit={
                  paymentSummaryData?.refundableDeposit ??
                  invoice.pricing?.refundableDeposit ??
                  0
                }
                paymentCount={paymentSummaryData?.paymentCount ?? payments.length}
                isLoading={paymentsLoading}
              />

              <PaymentHistory
                payments={payments}
                isLoading={paymentsLoading}
                onRetry={fetchInvoice}
                onRefundDeposit={(p) => setRefundTarget(p)}
                onReversePayment={(p) => {
                  setReverseReason("");
                  setReverseTarget(p);
                }}
                onRecordNew={
                  canRecordPayment ? () => setPaymentFormOpen(true) : undefined
                }
              />

              <NotificationHistory
                mode="scoped"
                entityIds={[invoice._id, ...payments.map((p) => p._id)]}
                recipientEmail={invoice.customer?.email || ""}
                expectedTypes={["invoice_generated", "payment_receipt"]}
                refreshKey={notificationRefreshKey}
                title="Invoice & Receipt Email Notifications"
                subtitle="Delivery status for generated PDF invoice and payment receipt emails"
              />
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <PaymentQRCode invoice={invoice} />

            <div className="bg-card rounded-xl border border-border shadow-2xs p-6 space-y-3 text-xs">
              <p className="font-semibold text-text-primary flex items-center gap-1.5">
                <StickyNote className="w-4 h-4 text-primary" />
                Invoice Notes & Actions
              </p>

              <p className="text-text-secondary leading-relaxed whitespace-pre-line">
                {invoice.notes || "No additional invoice notes."}
              </p>

              <div className="pt-3 border-t border-border space-y-2">
                {invoice.booking && (
                  <Link
                    to={`/admin/bookings/${invoice.booking._id || invoice.booking}`}
                    className="block text-center w-full py-2 px-3 rounded-lg border border-border font-medium text-text-primary hover:bg-slate-50 transition-colors"
                  >
                    View Linked Booking
                  </Link>
                )}

                <p className="text-[11px] text-text-secondary text-center">
                  Invoice email notifications are dispatched automatically upon generation when email SMTP is configured.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <InvoicePreview
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        invoiceId={invoice?._id}
        invoiceNumber={invoice?.invoiceNumber || ""}
      />

      <PaymentForm
        isOpen={paymentFormOpen}
        onClose={() => setPaymentFormOpen(false)}
        invoice={invoice}
        booking={invoice?.booking}
        onSuccess={async (res) => {
          toast.success(
            res.message || `Payment ${res.data?.paymentNumber || ""} recorded.`
          );
          await fetchInvoice();
        }}
      />

      <RefundModal
        isOpen={Boolean(refundTarget)}
        onClose={() => setRefundTarget(null)}
        payment={refundTarget}
        onSuccess={async (res) => {
          toast.success(res.message || "Deposit refunded successfully.");
          await fetchInvoice();
        }}
      />

      <Modal
        isOpen={Boolean(reverseTarget)}
        onClose={() => setReverseTarget(null)}
        title="Confirm Payment Reversal"
        description="Reversing restores this payment amount back onto the invoice outstanding balance."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleReverseSubmit} className="space-y-4">
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900">
            Reverse payment{" "}
            <strong className="font-mono">{reverseTarget?.paymentNumber}</strong>{" "}
            for <strong>{formatCurrency(reverseTarget?.amount || 0)}</strong>?
          </div>

          <Textarea
            label="Reversal Reason"
            rows={3}
            value={reverseReason}
            onChange={(e) => setReverseReason(e.target.value)}
            placeholder="Incorrect amount, failed bank settlement..."
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setReverseTarget(null)}
              disabled={isReversing}
            >
              Keep Payment
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              isLoading={isReversing}
              disabled={isReversing}
            >
              Confirm Reversal
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel Tax Invoice"
        description="Cancelling voids this invoice so a revised invoice can be generated for the booking if needed."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCancelSubmit} className="space-y-4">
          <Textarea
            label="Cancellation Reason"
            rows={3}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Booking pricing adjusted, discount added..."
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setCancelOpen(false)}
              disabled={isCancelling}
            >
              Keep Invoice
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              isLoading={isCancelling}
            >
              Confirm Cancellation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default InvoiceDetails;
