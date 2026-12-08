import { Phone, Mail, MapPin, Clock, FileText } from "lucide-react";

const toTelHref = (phone) => {
  if (!phone) return "";
  const cleaned = String(phone).replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : "";
};

export const Contact = ({ business = null }) => {
  const brandName = business?.businessName || "RentSphere Event Rentals";
  const phone = business?.phone || "";
  const email = business?.email || "";
  const openingHours = business?.openingHours || "";
  const telHref = toTelHref(phone);
  const fullAddress = [
    business?.address?.street,
    business?.address?.city,
    business?.address?.state,
    business?.address?.pincode,
    business?.address?.country,
  ]
    .filter(Boolean)
    .join(", ");

  const gstin = business?.taxConfig?.enabled ? business?.taxConfig?.gstin : "";

  return (
    <section id="contact" className="py-16 bg-surface border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">
            Contact & Visit Us
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            Book Directly with {brandName}
          </h2>
          <p className="text-sm sm:text-base text-text-secondary">
            Call or email our rental coordination desk with your equipment list, event date, and delivery venue.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl border border-border p-6 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center">
              <Phone className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
              Phone
            </h3>
            {telHref ? (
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
            ) : (
              <p className="text-xs text-text-secondary">
                Phone number not configured yet.
              </p>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-border p-6 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
              Email
            </h3>
            {email ? (
              <a
                href={`mailto:${email}`}
                className="text-sm font-semibold text-primary hover:underline break-all block"
              >
                {email}
              </a>
            ) : (
              <p className="text-xs text-text-secondary">
                Email address not configured yet.
              </p>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-border p-6 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
              Opening Hours
            </h3>
            <p className="text-sm text-text-primary leading-relaxed">
              {openingHours || "Contact us for current pickup & return hours."}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-border p-6 shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
              Shop Address
            </h3>
            <p className="text-sm text-text-primary leading-relaxed">
              {fullAddress || "Shop address details available upon phone inquiry."}
            </p>
            {gstin && (
              <p className="text-xs font-mono text-text-secondary inline-flex items-center gap-1 pt-1">
                <FileText className="w-3.5 h-3.5 text-primary" />
                GSTIN: {gstin}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
