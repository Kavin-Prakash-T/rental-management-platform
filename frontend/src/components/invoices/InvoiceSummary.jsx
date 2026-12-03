import { Link } from "react-router-dom";
import { Truck, ShieldCheck, IndianRupee } from "lucide-react";
import StatusBadge from "../common/StatusBadge.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";

export const InvoiceSummary = ({ invoice }) => {
  if (!invoice) return null;

  const pricing = invoice.pricing || {};
  const transport = pricing.transportation || {};
  const tax = pricing.tax || {};
  const rentalTypeLabel =
    invoice.rentalPeriod?.rentalType === "hourly" ? "hr" : "day";

  return (
    <div className="space-y-6">
      {/* Itemized Rental Charges */}
      <div className="bg-card rounded-xl border border-border shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h3 className="text-base font-semibold text-text-primary">
            Itemized Rental Charges ({invoice.items?.length || 0})
          </h3>
          <span className="text-xs text-text-secondary">
            Duration: {invoice.rentalPeriod?.duration || 1}{" "}
            {invoice.rentalPeriod?.rentalType === "hourly" ? "hour(s)" : "day(s)"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50/75 border-b border-border text-xs font-semibold text-text-secondary uppercase tracking-wider">
                <th className="py-3 px-4">Equipment</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4 text-center">Qty</th>
                <th className="py-3 px-4 text-right">Applied Rate</th>
                <th className="py-3 px-4 text-right">Line Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(invoice.items || []).map((item, idx) => (
                <tr key={item.product || idx} className="hover:bg-slate-50/50">
                  <td className="py-3 px-4 font-medium text-text-primary">
                    {item.product ? (
                      <Link
                        to={`/admin/products/${item.product}`}
                        className="hover:text-primary"
                      >
                        {item.name}
                      </Link>
                    ) : (
                      item.name
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs font-mono text-text-secondary">
                    {item.sku}
                  </td>
                  <td className="py-3 px-4 text-center font-semibold">
                    {item.quantity}
                  </td>
                  <td className="py-3 px-4 text-right text-xs text-text-secondary whitespace-nowrap">
                    {formatCurrency(item.appliedRate || 0)}/{rentalTypeLabel}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-text-primary whitespace-nowrap">
                    {formatCurrency(item.subtotal || 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pricing, Transportation, Deposit & Payment Summary */}
      <div className="bg-card rounded-xl border border-border shadow-2xs p-6 space-y-5">
        <h3 className="text-base font-semibold text-text-primary border-b border-border pb-3 flex items-center gap-2">
          <IndianRupee className="w-4 h-4 text-primary" />
          Tax, Transportation, Deposit & Payment Summary
        </h3>

        <div className="space-y-2.5 text-sm">
          <div className="flex justify-between text-text-secondary">
            <span>Equipment Rental Subtotal</span>
            <span className="font-medium text-text-primary">
              {formatCurrency(pricing.equipmentSubtotal || 0)}
            </span>
          </div>

          {pricing.discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Booking Discount</span>
              <span className="font-medium">
                − {formatCurrency(pricing.discount)}
              </span>
            </div>
          )}

          <div className="flex justify-between text-text-secondary">
            <span>Taxable Rental Amount</span>
            <span className="font-medium text-text-primary">
              {formatCurrency(pricing.taxableAmount || 0)}
            </span>
          </div>

          <div className="flex justify-between text-text-secondary">
            <span>
              GST ({tax.rate || 0}% — CGST {formatCurrency(tax.cgst || 0)}, SGST{" "}
              {formatCurrency(tax.sgst || 0)}
              {tax.igst > 0 ? `, IGST ${formatCurrency(tax.igst)}` : ""})
            </span>
            <span className="font-medium text-text-primary">
              {formatCurrency(tax.totalTax || 0)}
            </span>
          </div>

          <div className="flex justify-between pt-2 border-t border-border/60 font-medium text-text-primary">
            <span>Taxed Rental Revenue</span>
            <span>{formatCurrency(pricing.rentalRevenue || 0)}</span>
          </div>
        </div>

        {/* Transportation & Deposit Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border">
          <div className="p-4 rounded-xl bg-surface border border-border space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-text-primary inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-primary" />
                Transportation Breakdown
              </span>
              {transport.required && transport.paymentResponsibility !== "none" && (
                <StatusBadge status={transport.paymentResponsibility} />
              )}
            </div>

            {transport.required ? (
              <div className="space-y-1">
                <div className="flex justify-between text-text-secondary">
                  <span>Service Type:</span>
                  <span className="capitalize font-medium text-text-primary">
                    {transport.serviceType}
                  </span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>Shop Arrangement Fee:</span>
                  <span className="font-medium text-text-primary">
                    {formatCurrency(transport.arrangementFee || 0)}
                  </span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>Carrier Pass-Through Billed:</span>
                  <span className="font-medium text-text-primary">
                    {formatCurrency(transport.passThroughCost || 0)}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-border font-semibold text-text-primary">
                  <span>Total Transport on Invoice:</span>
                  <span>{formatCurrency(transport.totalCharged || 0)}</span>
                </div>
                {transport.paymentResponsibility === "customer_direct" && (
                  <p className="text-[11px] text-blue-700 pt-1">
                    External carrier charge is paid directly by customer to provider.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-text-secondary">No shop transportation billed.</p>
            )}
          </div>

          <div className="p-4 rounded-xl bg-surface border border-border space-y-2 text-xs">
            <span className="font-semibold text-text-primary inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" />
              Refundable Security Deposit
            </span>
            <p className="text-lg font-bold text-text-primary">
              {formatCurrency(pricing.refundableDeposit || 0)}
            </p>
            <p className="text-[11px] text-text-secondary leading-relaxed">
              Held against equipment loss or damage and refunded after physical check-in inspection.
            </p>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="p-4 rounded-xl bg-slate-50 border border-border space-y-2.5 text-sm">
          <div className="flex justify-between font-bold text-text-primary">
            <span>Total Invoice Amount</span>
            <span>{formatCurrency(pricing.totalInvoiceAmount || 0)}</span>
          </div>

          <div className="flex justify-between text-emerald-700 font-medium">
            <span>Verified Payments / Advances Received</span>
            <span>− {formatCurrency(pricing.totalPaid || 0)}</span>
          </div>

          <div className="flex justify-between pt-2.5 border-t border-border text-base font-bold">
            <span className="text-text-primary">Outstanding Balance Due</span>
            <span
              className={
                invoice.status === "cancelled"
                  ? "text-text-secondary line-through"
                  : pricing.outstandingBalance > 0
                  ? "text-amber-700"
                  : "text-primary"
              }
            >
              {formatCurrency(pricing.outstandingBalance || 0)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceSummary;
