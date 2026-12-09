import { Phone, Mail, MapPin, Clock } from "lucide-react";
import STATIC_BUSINESS_INFO from "../../config/businessInfo.js";

const toTelHref = (phone) =>
  `tel:${String(phone || "").replace(/[^\d+]/g, "")}`;

export const Contact = ({ business = STATIC_BUSINESS_INFO }) => {
  const brandName = business.businessName;
  const phone = business.phone;
  const email = business.email;
  const openingHours = business.openingHours;
  const telHref = toTelHref(phone);
  const fullAddress = [
    business.address?.street,
    business.address?.city,
    business.address?.state,
    business.address?.pincode,
    business.address?.country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <section id="contact" className="py-12 sm:py-16 bg-surface border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">
            Contact &amp; Visit Us
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            Book Directly with {brandName}
          </h2>
          <p className="text-sm sm:text-base text-text-secondary">
            Call or email our rental coordination desk with your equipment list, event date, and delivery venue.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white rounded-2xl border border-border p-5 sm:p-6 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center">
              <Phone className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
              Phone
            </h3>
            <div className="space-y-2">
              <a
                href={telHref}
                className="text-base font-bold text-primary hover:underline block"
              >
                {phone}
              </a>
              <a
                href={telHref}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                Call Now
              </a>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-border p-5 sm:p-6 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
              Email
            </h3>
            <a
              href={`mailto:${email}`}
              className="text-sm font-semibold text-primary hover:underline break-all block"
            >
              {email}
            </a>
          </div>

          <div className="bg-white rounded-2xl border border-border p-5 sm:p-6 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
              Opening Hours
            </h3>
            <p className="text-sm text-text-primary leading-relaxed break-words">
              {openingHours}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-border p-5 sm:p-6 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
              Shop Address
            </h3>
            <p className="text-sm text-text-primary leading-relaxed break-words">
              {fullAddress}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
