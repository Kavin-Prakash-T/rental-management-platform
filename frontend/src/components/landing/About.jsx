import { ShieldCheck, FileText, RefreshCw } from "lucide-react";
import STATIC_BUSINESS_INFO from "../../config/businessInfo.js";

export const About = ({ business = STATIC_BUSINESS_INFO }) => {
  const brandName = business.businessName;
  const policies = business.rentalPolicies || {};
  const addressParts = [
    business.address?.street,
    business.address?.city,
    business.address?.state,
    business.address?.pincode,
  ].filter(Boolean);

  return (
    <section id="about" className="py-12 sm:py-16 bg-white border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <div className="max-w-3xl space-y-2.5 sm:space-y-3">
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">
            About Us
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            About {brandName}
          </h2>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
            {brandName} provides event and production equipment rentals with clear daily and hourly pricing, transparent deposit terms, and dedicated booking support from{" "}
            {addressParts.join(", ")}.
          </p>
        </div>

        <div id="policies" className="space-y-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
              Rental Policies
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-text-primary tracking-tight">
              Terms, Cancellation &amp; Equipment Care
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <div className="p-5 sm:p-6 rounded-2xl border border-border bg-surface/60 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <h4 className="text-base font-semibold text-text-primary">
                Clear Rental Terms
              </h4>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                {policies.termsAndConditions}
              </p>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl border border-border bg-surface/60 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center">
                <RefreshCw className="w-5 h-5" />
              </div>
              <h4 className="text-base font-semibold text-text-primary">
                Cancellation Policy
              </h4>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                {policies.cancellationPolicy}
              </p>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl border border-border bg-surface/60 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="text-base font-semibold text-text-primary">
                Deposit &amp; Equipment Care
              </h4>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                {policies.damagePolicy}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
