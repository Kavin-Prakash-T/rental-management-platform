import { ShieldCheck, FileText, RefreshCw } from "lucide-react";

export const About = ({ business = null }) => {
  const brandName = business?.businessName || "RentSphere Event Rentals";
  const policies = business?.rentalPolicies || {};
  const addressParts = [
    business?.address?.street,
    business?.address?.city,
    business?.address?.state,
    business?.address?.pincode,
  ].filter(Boolean);

  return (
    <section id="about" className="py-16 bg-white border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-3xl space-y-3">
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">
            About Us
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            About {brandName}
          </h2>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
            {brandName} provides event and production equipment rentals with clear daily and hourly pricing, transparent deposit terms, and dedicated booking support
            {addressParts.length > 0 ? ` from ${addressParts.join(", ")}.` : "."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl border border-border bg-surface/60 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-text-primary">
              Clear Rental Terms
            </h3>
            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
              {policies.termsAndConditions ||
                "Equipment is inspected before dispatch and must be returned in good working condition."}
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-border bg-surface/60 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center">
              <RefreshCw className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-text-primary">
              Cancellation Policy
            </h3>
            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
              {policies.cancellationPolicy ||
                "Contact our desk ahead of your scheduled rental window for booking adjustments or cancellations."}
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-border bg-surface/60 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-text-primary">
              Deposit & Equipment Care
            </h3>
            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
              {policies.damagePolicy ||
                "Refundable security deposits are verified and returned upon physical return check-in."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
