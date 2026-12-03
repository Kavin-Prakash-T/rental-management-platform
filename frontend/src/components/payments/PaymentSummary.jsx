import { IndianRupee, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import Skeleton from "../common/Skeleton.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";

export const PaymentSummary = ({
  totalPayable = 0,
  amountCollected = 0,
  outstandingBalance = 0,
  refundableDeposit = 0,
  paymentCount = 0,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-card p-4 rounded-xl border border-border shadow-2xs space-y-2"
          >
            <Skeleton height="h-3" width="w-24" />
            <Skeleton height="h-6" width="w-28" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-card p-4 rounded-xl border border-border shadow-2xs flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
            Total Payable
          </p>
          <p className="text-xl font-bold text-text-primary mt-1.5">
            {formatCurrency(totalPayable)}
          </p>
          <p className="text-[11px] text-text-secondary mt-1">
            {paymentCount} transaction(s) recorded
          </p>
        </div>
        <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
          <IndianRupee className="w-4 h-4" />
        </div>
      </div>

      <div className="bg-card p-4 rounded-xl border border-border shadow-2xs flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
            Amount Collected
          </p>
          <p className="text-xl font-bold text-emerald-700 mt-1.5">
            {formatCurrency(amountCollected)}
          </p>
          <p className="text-[11px] text-emerald-700 mt-1">
            Verified cash, UPI & bank receipts
          </p>
        </div>
        <div className="w-9 h-9 rounded-lg bg-icon-bg text-primary flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-4 h-4" />
        </div>
      </div>

      <div className="bg-card p-4 rounded-xl border border-border shadow-2xs flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
            Outstanding Balance
          </p>
          <p
            className={`text-xl font-bold mt-1.5 ${
              outstandingBalance > 0 ? "text-amber-700" : "text-primary"
            }`}
          >
            {formatCurrency(outstandingBalance)}
          </p>
          <p className="text-[11px] text-text-secondary mt-1">
            {outstandingBalance > 0 ? "Remaining due" : "Settled in full"}
          </p>
        </div>
        <div
          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
            outstandingBalance > 0
              ? "bg-amber-50 text-amber-600"
              : "bg-icon-bg text-primary"
          }`}
        >
          <Clock className="w-4 h-4" />
        </div>
      </div>

      <div className="bg-card p-4 rounded-xl border border-border shadow-2xs flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
            Refundable Deposit
          </p>
          <p className="text-xl font-bold text-text-primary mt-1.5">
            {formatCurrency(refundableDeposit)}
          </p>
          <p className="text-[11px] text-text-secondary mt-1">
            Security deposit component
          </p>
        </div>
        <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};

export default PaymentSummary;
