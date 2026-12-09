import { Phone, Mail, Clock, MapPin } from "lucide-react";
import BrandLogoIcon from "../common/BrandLogoIcon.jsx";
import STATIC_BUSINESS_INFO from "../../config/businessInfo.js";

const toTelHref = (phone) =>
  `tel:${String(phone || "").replace(/[^\d+]/g, "")}`;

export const Footer = ({ business = STATIC_BUSINESS_INFO }) => {
  const brandName = business.businessName;
  const phone = business.phone;
  const telHref = toTelHref(phone);
  const email = business.email;
  const openingHours = business.openingHours;
  const cityState = [business.address?.city, business.address?.state]
    .filter(Boolean)
    .join(", ");
  const year = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-slate-300 py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center shrink-0">
              <BrandLogoIcon className="w-4 h-4" />
            </div>
            <span className="text-base font-bold text-white tracking-tight">
              {brandName}
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
            Event equipment rental catalog, transparent rates, and coordinated logistics support in {cityState}.
          </p>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
            Sections
          </h4>
          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-2 text-xs"
          >
            <a href="#about" className="py-0.5 hover:text-emerald-400 transition-colors">
              About Us
            </a>
            <a href="#services" className="py-0.5 hover:text-emerald-400 transition-colors">
              Services
            </a>
            <a href="#products" className="py-0.5 hover:text-emerald-400 transition-colors">
              Equipment Catalog
            </a>
            <a
              href="#how-it-works"
              className="py-0.5 hover:text-emerald-400 transition-colors"
            >
              How It Works
            </a>
            <a href="#faq" className="py-0.5 hover:text-emerald-400 transition-colors">
              FAQ
            </a>
            <a href="#contact" className="py-0.5 hover:text-emerald-400 transition-colors">
              Contact
            </a>
          </nav>
        </div>

        <div className="space-y-2.5 text-xs">
          <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
            Contact &amp; Hours
          </h4>

          <a
            href={telHref}
            className="flex items-center gap-2 text-slate-300 hover:text-emerald-400 transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{phone}</span>
          </a>

          <a
            href={`mailto:${email}`}
            className="flex items-center gap-2 text-slate-300 hover:text-emerald-400 transition-colors break-all"
          >
            <Mail className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{email}</span>
          </a>

          <p className="flex items-start gap-2 text-slate-400">
            <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
            <span>{cityState}</span>
          </p>

          <p className="flex items-start gap-2 text-slate-400">
            <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
            <span>{openingHours}</span>
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 sm:mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500 text-center sm:text-left">
        <p>
          © {year} {brandName}. All rights reserved.
        </p>
        <p>Transparent daily &amp; hourly equipment rentals</p>
      </div>
    </footer>
  );
};

export default Footer;
