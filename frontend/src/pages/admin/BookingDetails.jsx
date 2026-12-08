import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  CheckCircle,
  XCircle,
  Truck,
  RotateCcw,
  User,
  Phone,
  Mail,
  Calendar,
  StickyNote,
  Receipt,
  Download,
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
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import BookingTimeline from "../../components/bookings/BookingTimeline.jsx";
import IssueEquipmentModal from "../../components/inventory/IssueEquipmentModal.jsx";
import ReturnEquipmentModal from "../../components/inventory/ReturnEquipmentModal.jsx";
import PaymentSummary from "../../components/payments/PaymentSummary.jsx";
import PaymentHistory from "../../components/payments/PaymentHistory.jsx";
import PaymentForm from "../../components/payments/PaymentForm.jsx";
import RefundModal from "../../components/payments/RefundModal.jsx";
import NotificationHistory from "../../components/notifications/NotificationHistory.jsx";
import bookingService from "../../services/bookingService.js";
import invoiceService from "../../services/invoiceService.js";
import paymentService from "../../services/paymentService.js";
import { downloadBlobFile } from "../../utils/downloadFile.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDateTime } from "../../utils/formatDate.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

export const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  const [issueOpen, setIssueOpen] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);

  const [activeInvoice, setActiveInvoice] = useState(null);
  const [isGeneratingInvoice, setIsGeneratingInvoice] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const [bookingPayments, setBookingPayments] = useState([]);
  const [paymentFormOpen, setPaymentFormOpen] = useState(false);
  const [refundTarget, setRefundTarget] = useState(null);
  const [reverseTarget, setReverseTarget] = useState(null);
  const [reverseReason, setReverseReason] = useState("");
  const [isReversing, setIsReversing] = useState(false);
  const [notificationRefreshKey, setNotificationRefreshKey] = useState(0);

  const fetchBooking = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [bookRes, invRes, payRes] = await Promise.all([
        bookingService.getBookingById(id),
        invoiceService.getInvoices({ booking: id, limit: 10 }).catch(() => null),
        paymentService.getPayments({ booking: id, limit: 50 }).catch(() => null),
      ]);
      setBooking(bookRes.data || null);
      const nonCancelled = (invRes?.data?.invoices || []).find(
        (inv) => inv.status !== "cancelled"
      );
      setActiveInvoice(nonCancelled || null);
      setBookingPayments(payRes?.data?.payments || []);
      setNotificationRefreshKey((k) => k + 1);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load booking details."));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      bookingService.getBookingById(id),
      invoiceService.getInvoices({ booking: id, limit: 10 }).catch(() => null),
      paymentService.getPayments({ booking: id, limit: 50 }).catch(() => null),
    ])
      .then(([bookRes, invRes, payRes]) => {
        if (!isMounted) return;
        setError(null);
        setBooking(bookRes.data || null);
        const nonCancelled = (invRes?.data?.invoices || []).find(
          (inv) => inv.status !== "cancelled"
        );
        setActiveInvoice(nonCancelled || null);
        setBookingPayments(payRes?.data?.payments || []);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to load booking details."));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleConfirm = async () => {
    setIsConfirming(true);
    try {
      const res = await bookingService.confirmBooking(id);
      toast.success(res.message || "Booking confirmed and equipment reserved.");
      setConfirmOpen(false);
      await fetchBooking();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to confirm booking."));
    } finally {
      setIsConfirming(false);
    }
  };

  const handleCancel = async (e) => {
    e.preventDefault();
    setIsCancelling(true);
    try {
      const res = await bookingService.cancelBooking(id, cancelReason.trim());
      toast.success(res.message || "Booking cancelled.");
      setCancelOpen(false);
      setCancelReason("");
      await fetchBooking();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to cancel booking."));
    } finally {
      setIsCancelling(false);
    }
  };

  const handleGenerateInvoice = async () => {
    setIsGeneratingInvoice(true);
    try {
      const res = await invoiceService.generateInvoice(id);
      toast.success(
        res.message || `Invoice ${res.data?.invoiceNumber || ""} generated.`
      );
      await fetchBooking();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to generate invoice."));
    } finally {
      setIsGeneratingInvoice(false);
    }
  };

  const handleReversePayment = async (e) => {
    e.preventDefault();
    if (!reverseTarget || isReversing) return;
    setIsReversing(true);
    try {
      const res = await paymentService.reversePayment(reverseTarget._id, {
        ...(reverseReason.trim() ? { reason: reverseReason.trim() } : {}),
      });
      toast.success(res.message || "Payment reversed successfully.");
      setReverseTarget(null);
      setReverseReason("");
      await fetchBooking();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to reverse payment."));
    } finally {
      setIsReversing(false);
    }
  };

  const handleDownloadInvoicePdf = async () => {
    if (!activeInvoice) return;
    setIsDownloadingPdf(true);
    try {
      const blob = await invoiceService.getInvoicePdfBlob(activeInvoice._id);
      downloadBlobFile(blob, `Invoice-${activeInvoice.invoiceNumber}.pdf`);
      toast.success(`Downloaded Invoice-${activeInvoice.invoiceNumber}.pdf`);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to download PDF invoice."));
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const canEdit = booking && ["draft", "confirmed", "issued"].includes(booking.status);
  const canConfirm = booking && booking.status === "draft";
  const canIssue = booking && booking.status === "confirmed";
  const canReturn = booking && booking.status === "issued";
  const canRecordPayment = booking && booking.status !== "cancelled";
  const canGenerateInvoice =
    booking &&
    ["confirmed", "issued", "completed"].includes(booking.status) &&
    !activeInvoice;
  const canCancel = booking && ["draft", "confirmed"].includes(booking.status);

  return (
    <div className="space-y-6">
      <PageHeader
        title={booking ? `Booking ${booking.bookingNumber}` : "Booking Details"}
        subtitle="Inspect reserved equipment, authoritative pricing, and rental lifecycle"
        badge={booking && <StatusBadge status={booking.status} />}
        breadcrumbs={
          <div className="flex items-center gap-1.5">
            <Link to="/admin/bookings" className="hover:text-text-primary transition-colors">
              Bookings
            </Link>
            <span>/</span>
            <span className="text-text-primary font-medium">
              {booking?.bookingNumber || "Details"}
            </span>
          </div>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={ArrowLeft}
              onClick={() => navigate("/admin/bookings")}
            >
              Back to Bookings
            </Button>

            {canEdit && (
              <Button
                variant="outline"
                size="sm"
                icon={Pencil}
                onClick={() => navigate(`/admin/bookings/${id}/edit`)}
              >
                Edit
              </Button>
            )}

            {canConfirm && (
              <Button
                variant="primary"
                size="sm"
                icon={CheckCircle}
                onClick={() => setConfirmOpen(true)}
              >
                Confirm Booking
              </Button>
            )}

            {canIssue && (
              <Button
                variant="primary"
                size="sm"
                icon={Truck}
                onClick={() => setIssueOpen(true)}
              >
                Issue Equipment
              </Button>
            )}

            {canReturn && (
              <Button
                variant="primary"
                size="sm"
                icon={RotateCcw}
                onClick={() => setReturnOpen(true)}
              >
                Return Equipment
              </Button>
            )}

            {activeInvoice ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  icon={Receipt}
                  onClick={() => navigate(`/admin/invoices/${activeInvoice._id}`)}
                >
                  View Invoice ({activeInvoice.invoiceNumber})
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  icon={Download}
                  isLoading={isDownloadingPdf}
                  onClick={handleDownloadInvoicePdf}
                >
                  PDF
                </Button>
              </>
            ) : (
              canGenerateInvoice && (
                <Button
                  variant="outline"
                  size="sm"
                  icon={Receipt}
                  isLoading={isGeneratingInvoice}
                  onClick={handleGenerateInvoice}
                >
                  Generate Invoice
                </Button>
              )
            )}

            {canRecordPayment && (
              <Button
                variant="outline"
                size="sm"
                icon={CreditCard}
                onClick={() => setPaymentFormOpen(true)}
              >
                Record Payment
              </Button>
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
                Cancel Booking
              </Button>
            )}
          </>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-card p-6 rounded-xl border border-border space-y-4">
            <Skeleton count={6} height="h-10" />
          </div>
          <div className="bg-card p-6 rounded-xl border border-border space-y-4">
            <Skeleton count={5} height="h-10" />
          </div>
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load booking details"
          message={error}
          onRetry={fetchBooking}
        />
      ) : booking ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-card rounded-xl border border-border shadow-2xs p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  Customer Details
                </p>
                {booking.customer ? (
                  <div className="space-y-1.5 text-sm">
                    <Link
                      to={`/admin/customers/${booking.customer._id}`}
                      className="font-semibold text-text-primary hover:text-primary inline-flex items-center gap-1.5"
                    >
                      <User className="w-4 h-4 text-primary" />
                      {booking.customer.name}
                    </Link>
                    <p className="text-xs text-text-secondary flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" />
                      {booking.customer.phone}
                    </p>
                    {booking.customer.email && (
                      <p className="text-xs text-text-secondary flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5" />
                        {booking.customer.email}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-text-secondary">Unknown customer</p>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  Rental Window & Basis
                </p>
                <div className="space-y-1 text-xs">
                  <p className="flex items-center gap-1.5 text-text-primary">
                    <Calendar className="w-3.5 h-3.5 text-primary" />
                    <span>
                      <strong>Start:</strong> {formatDateTime(booking.startDate)}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5 text-text-primary">
                    <Calendar className="w-3.5 h-3.5 text-primary" />
                    <span>
                      <strong>End:</strong> {formatDateTime(booking.endDate)}
                    </span>
                  </p>
                  <p className="text-text-secondary capitalize pt-1">
                    Billing Type: <strong className="text-text-primary">{booking.rentalType}</strong> (
                    {booking.duration} {booking.rentalType === "hourly" ? "hr(s)" : "day(s)"})
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
              <div className="px-6 py-4 border-b border-border">
                <h3 className="text-base font-semibold text-text-primary">
                  Reserved Equipment Items ({booking.items?.length || 0})
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-50/75 border-b border-border text-xs font-semibold text-text-secondary uppercase tracking-wider">
                      <th className="py-3 px-4">Equipment</th>
                      <th className="py-3 px-4 text-center">Qty</th>
                      <th className="py-3 px-4 text-center">Issued / Returned</th>
                      <th className="py-3 px-4 text-right">Applied Rate</th>
                      <th className="py-3 px-4 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {(booking.items || []).map((item, idx) => {
                      const issuedQty = item.issuedQuantity || 0;
                      const returnedQty = item.returnedQuantity || 0;
                      const damagedQty = item.damagedQuantity || 0;
                      const serviceableReturned = Math.max(0, returnedQty - damagedQty);
                      const pendingReturn = Math.max(0, issuedQty - returnedQty);

                      return (
                        <tr key={item._id || idx} className="hover:bg-slate-50/50">
                          <td className="py-3 px-4">
                            <Link
                              to={`/admin/products/${item.product?._id || item.product}`}
                              className="font-medium text-text-primary hover:text-primary block"
                            >
                              {item.name || item.product?.name}
                            </Link>
                            <span className="text-xs font-mono text-text-secondary">
                              {item.sku || item.product?.sku}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center font-semibold">
                            {item.quantity}
                          </td>
                          <td className="py-3 px-4 text-center text-xs">
                            <div className="font-medium text-text-primary">
                              {issuedQty} issued / {returnedQty} returned
                            </div>
                            {issuedQty > 0 && (
                              <div className="flex flex-wrap items-center justify-center gap-1.5 mt-1 text-[11px]">
                                {serviceableReturned > 0 && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    {serviceableReturned} serviceable
                                  </span>
                                )}
                                {damagedQty > 0 && (
                                  <span className="px-1.5 py-0.5 rounded bg-red-50 text-danger border border-red-200">
                                    {damagedQty} damaged
                                  </span>
                                )}
                                {pendingReturn > 0 && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                                    {pendingReturn} pending
                                  </span>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right text-xs text-text-secondary whitespace-nowrap">
                            {formatCurrency(item.rateSnapshot?.appliedRate || 0)}/
                            {item.rateSnapshot?.rentalType === "hourly" ? "hr" : "day"}
                          </td>
                          <td className="py-3 px-4 text-right font-semibold text-text-primary whitespace-nowrap">
                            {formatCurrency(item.subtotal || 0)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-card rounded-xl border border-border shadow-2xs p-6 space-y-4">
              <h3 className="text-base font-semibold text-text-primary border-b border-border pb-3">
                Authoritative Financial Breakdown
              </h3>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-text-secondary">
                  <span>Equipment Subtotal</span>
                  <span className="font-medium text-text-primary">
                    {formatCurrency(booking.subtotal || 0)}
                  </span>
                </div>

                {booking.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span className="font-medium">
                      − {formatCurrency(booking.discount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-text-secondary">
                  <span>
                    GST ({booking.tax?.rate || 0}% — CGST {formatCurrency(booking.tax?.cgst || 0)}, SGST{" "}
                    {formatCurrency(booking.tax?.sgst || 0)})
                  </span>
                  <span className="font-medium text-text-primary">
                    {formatCurrency(booking.tax?.totalTax || 0)}
                  </span>
                </div>

                <div className="flex justify-between text-text-secondary">
                  <span>Transportation Fee</span>
                  <span className="font-medium text-text-primary">
                    {formatCurrency(booking.transportation?.fee || 0)}
                  </span>
                </div>

                <div className="flex justify-between text-text-secondary">
                  <span>Refundable Security Deposit</span>
                  <span className="font-medium text-text-primary">
                    {formatCurrency(booking.refundableDeposit || 0)}
                  </span>
                </div>

                <div className="flex justify-between pt-3 border-t border-border text-base font-bold text-text-primary">
                  <span>Total Booking Value</span>
                  <span className="text-primary">
                    {formatCurrency(booking.totalAmount || 0)}
                  </span>
                </div>
              </div>

              {(booking.transportation?.required || booking.notes) && (
                <div className="pt-4 border-t border-border grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {booking.transportation?.required && (
                    <div className="p-3.5 rounded-lg bg-surface border border-border space-y-1">
                      <p className="font-semibold text-text-primary inline-flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-primary" />
                        Transportation: <span className="capitalize">{booking.transportation.type}</span>
                      </p>
                      <p className="text-text-secondary">
                        {[
                          booking.transportation.deliveryAddress?.street,
                          booking.transportation.deliveryAddress?.city,
                          booking.transportation.deliveryAddress?.state,
                          booking.transportation.deliveryAddress?.pincode,
                        ]
                          .filter(Boolean)
                          .join(", ") || "No delivery address specified"}
                      </p>
                    </div>
                  )}

                  {booking.notes && (
                    <div className="p-3.5 rounded-lg bg-surface border border-border space-y-1">
                      <p className="font-semibold text-text-primary inline-flex items-center gap-1.5">
                        <StickyNote className="w-3.5 h-3.5 text-primary" />
                        Notes
                      </p>
                      <p className="text-text-secondary whitespace-pre-line">
                        {booking.notes}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {(() => {
              const verifiedCollected = bookingPayments
                .filter(
                  (p) =>
                    p.status === "verified" &&
                    ["advance", "rental", "deposit"].includes(p.purpose)
                )
                .reduce((acc, p) => acc + (p.amount || 0), 0);
              const totalPayable =
                activeInvoice?.pricing?.totalInvoiceAmount ??
                booking.totalAmount ??
                0;
              const amountCollected =
                activeInvoice?.pricing?.totalPaid ?? verifiedCollected;
              const outstandingBalance =
                activeInvoice?.pricing?.outstandingBalance ??
                Math.max(0, totalPayable - amountCollected);

              return (
                <div className="space-y-4">
                  <PaymentSummary
                    totalPayable={totalPayable}
                    amountCollected={amountCollected}
                    outstandingBalance={outstandingBalance}
                    refundableDeposit={
                      activeInvoice?.pricing?.refundableDeposit ??
                      booking.refundableDeposit ??
                      0
                    }
                    paymentCount={bookingPayments.length}
                  />

                  <PaymentHistory
                    payments={bookingPayments}
                    onRetry={fetchBooking}
                    onRefundDeposit={(p) => setRefundTarget(p)}
                    onReversePayment={(p) => {
                      setReverseReason("");
                      setReverseTarget(p);
                    }}
                    onRecordNew={
                      canRecordPayment
                        ? () => setPaymentFormOpen(true)
                        : undefined
                    }
                  />

                  <NotificationHistory
                    mode="scoped"
                    entityIds={[
                      booking._id,
                      ...(activeInvoice?._id ? [activeInvoice._id] : []),
                      ...bookingPayments.map((p) => p._id),
                    ]}
                    recipientEmail={booking.customer?.email || ""}
                    expectedTypes={[
                      "booking_confirmation",
                      "equipment_issued",
                      "invoice_generated",
                      "payment_receipt",
                      "upcoming_return_reminder",
                      "rental_completed",
                    ]}
                    refreshKey={notificationRefreshKey}
                    bookingId={booking._id}
                    canSendReturnReminder={booking.status === "issued"}
                    title="Customer Email Notifications"
                    subtitle="Delivery status for booking confirmations, issuance, invoices, receipts, and reminders"
                  />
                </div>
              );
            })()}
          </div>

          <div className="lg:col-span-1">
            <BookingTimeline booking={booking} />
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
        title="Confirm Booking & Reserve Stock"
        message={
          booking
            ? `Confirm booking ${booking.bookingNumber}? This verifies stock availability and reserves equipment units.`
            : ""
        }
        confirmText="Confirm & Reserve"
        cancelText="Cancel"
        variant="primary"
        isLoading={isConfirming}
      />

      <IssueEquipmentModal
        isOpen={issueOpen}
        onClose={() => setIssueOpen(false)}
        booking={booking}
        onSuccess={async (res) => {
          toast.success(res.message || "Equipment issued to customer.");
          await fetchBooking();
        }}
      />

      <ReturnEquipmentModal
        isOpen={returnOpen}
        onClose={() => setReturnOpen(false)}
        booking={booking}
        onSuccess={async (res) => {
          toast.success(res.message || "Equipment return recorded successfully.");
          await fetchBooking();
        }}
      />

      <PaymentForm
        isOpen={paymentFormOpen}
        onClose={() => setPaymentFormOpen(false)}
        booking={booking}
        invoice={activeInvoice}
        onSuccess={async (res) => {
          toast.success(
            res.message || `Payment ${res.data?.paymentNumber || ""} recorded.`
          );
          await fetchBooking();
        }}
      />

      <RefundModal
        isOpen={Boolean(refundTarget)}
        onClose={() => setRefundTarget(null)}
        payment={refundTarget}
        onSuccess={async (res) => {
          toast.success(res.message || "Deposit refunded successfully.");
          await fetchBooking();
        }}
      />

      <Modal
        isOpen={Boolean(reverseTarget)}
        onClose={() => setReverseTarget(null)}
        title="Confirm Payment Reversal"
        description="Reversing voids the payment receipt and updates any linked invoice outstanding balance."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleReversePayment} className="space-y-4">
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
            placeholder="Incorrect amount, bounced bank transfer..."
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
        title="Cancel Rental Booking"
        description="Cancelling releases any reserved stock back to available inventory."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCancel} className="space-y-4">
          <Textarea
            label="Cancellation Reason"
            rows={3}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Optional reason for cancellation..."
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setCancelOpen(false)}
              disabled={isCancelling}
            >
              Keep Booking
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

export default BookingDetails;
