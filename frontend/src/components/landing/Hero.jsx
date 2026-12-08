import { Phone, ArrowRight, Clock, MapPin, ShieldCheck } from "lucide-react";

const toTelHref = (phone) => {
  if (!phone) return "";
  const cleaned = String(phone).replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : "";
};

export const Hero = ({ business = null, isLoading = false }) => {
  const brandName = business?.businessName || "RentSphere Event Rentals";
  const phone = business?.phone || "";
  const telHref = toTelHref(phone);
  const openingHours = business?.openingHours || "";
  const cityState = [business?.address?.city, business?.address?.state]
    .filter(Boolean)
    .join(", ");

  return (
    <section
      id="top"
      className="bg-surface border-b border-border py-16 sm:py-20 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-primary">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{brandName}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-text-primary tracking-tight leading-tight">
            Reliable Event Equipment Rentals, Built for Smooth Execution
          </h1>

          <p className="text-base sm:text-lg text-text-secondary max-w-2xl leading-relaxed">
            Explore transparent daily and hourly rental rates across our active equipment catalog. Reach out directly by phone or visit our shop to confirm dates, arrange transportation, and reserve your gear.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            {telHref ? (
              <a
                href={telHref}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Call {phone}</span>
              </a>
            ) : (
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Contact Our Team</span>
              </a>
            )}

            <a
              href="#products"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-border hover:border-primary/50 hover:bg-emerald-50/40 text-text-primary text-sm font-semibold transition-colors"
            >
              <span>Browse Equipment Catalog</span>
              <ArrowRight className="w-4 h-4 text-primary" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl border border-border p-6 shadow-2xs space-y-4">
            <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider border-b border-border pb-3">
              Business Desk & Rental Hours
            </h2>

            {isLoading ? (
              <div className="space-y-3 animate-pulse">
                <div className="h-4 bg-slate-200 rounded w-3/4" />
                <div className="h-4 bg-slate-200 rounded w-1/2" />
                <div className="h-4 bg-slate-200 rounded w-2/3" />
              </div>
            ) : (
              <div className="space-y-3.5 text-sm">
                {openingHours && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-icon-bg text-primary flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                        Opening Hours
                      </p>
                      <p className="text-text-primary font-medium mt-0.5">
                        {openingHours}
                      </p>
                    </div>
                  </div>
                )}

                {phone && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-icon-bg text-primary flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                        Direct Inquiry Desk
                      </p>
                      <a
                        href={telHref}
                        className="text-primary font-semibold hover:underline mt-0.5 inline-block"
                      >
                        {phone}
                      </a>
                    </div>
                  </div>
                )}

                {cityState && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-icon-bg text-primary flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                        Service Location
                      </p>
                      <p className="text-text-primary font-medium mt-0.5">
                        {cityState}
                      </p>
                    </div>
                  </div>
                )}

                {!openingHours && !phone && !cityState && (
                  <p className="text-xs text-text-secondary">
                    Browse available equipment below or reach out through the Contact section.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
