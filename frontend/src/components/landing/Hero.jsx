import {
  Phone,
  Mail,
  ArrowRight,
  Clock,
  MapPin,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import STATIC_BUSINESS_INFO from "../../config/businessInfo.js";

const toTelHref = (phone) =>
  `tel:${String(phone || "").replace(/[^\d+]/g, "")}`;

const HERO_HIGHLIGHTS = [
  "Inspected Before Dispatch",
  "Transparent Daily & Hourly Rates",
  "Coimbatore Pickup & Delivery",
];

export const Hero = ({ business = STATIC_BUSINESS_INFO }) => {
  const brandName = business.businessName;
  const phone = business.phone;
  const email = business.email;
  const telHref = toTelHref(phone);
  const openingHours = business.openingHours;
  const fullAddress = [
    business.address?.street,
    business.address?.city,
    business.address?.state,
    business.address?.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-gradient-to-b from-emerald-50/70 via-surface to-white border-b border-border py-12 sm:py-16 lg:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-200/30 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-emerald-200 shadow-2xs text-xs font-semibold text-primary">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>
              {brandName} · {business.address?.city || "Coimbatore"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-text-primary tracking-tight leading-[1.15]">
            Event &amp; Production Equipment Rentals,{" "}
            <span className="text-primary">Ready When You Are</span>
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-text-secondary max-w-2xl leading-relaxed">
            Browse verified equipment with clear daily and hourly pricing. Speak directly with our Coimbatore rental desk to confirm stock for your event dates, arrange transport, and reserve your gear.
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
            <a
              href={telHref}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-semibold shadow-sm shadow-emerald-900/10 transition-colors"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span>Call {phone}</span>
            </a>

            <a
              href="#products"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white border border-border hover:border-primary/50 hover:bg-emerald-50/40 text-text-primary text-sm font-semibold transition-colors"
            >
              <span>Explore Equipment Catalog</span>
              <ArrowRight className="w-4 h-4 text-primary shrink-0" />
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-text-secondary">
            {HERO_HIGHLIGHTS.map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl border border-emerald-100 shadow-lg shadow-slate-200/60 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 bg-primary text-white flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium text-emerald-100 uppercase tracking-wider">
                  Direct Booking Desk
                </p>
                <h2 className="text-sm sm:text-base font-semibold">
                  {brandName}
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-medium shrink-0">
                {business.address?.city || "Coimbatore"}
              </span>
            </div>

            <div className="p-5 sm:p-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-icon-bg text-primary flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
                    Opening Hours
                  </p>
                  <p className="text-xs sm:text-sm text-text-primary font-medium mt-0.5 break-words">
                    {openingHours}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-icon-bg text-primary flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
                    Phone Inquiry
                  </p>
                  <a
                    href={telHref}
                    className="text-sm font-semibold text-primary hover:underline mt-0.5 inline-block"
                  >
                    {phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-icon-bg text-primary flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
                    Email
                  </p>
                  <a
                    href={`mailto:${email}`}
                    className="text-xs sm:text-sm font-semibold text-primary hover:underline mt-0.5 block break-all"
                  >
                    {email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-1 border-t border-border">
                <div className="w-9 h-9 rounded-xl bg-icon-bg text-primary flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
                    Shop Location
                  </p>
                  <p className="text-xs sm:text-sm text-text-primary font-medium mt-0.5 break-words">
                    {fullAddress}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
