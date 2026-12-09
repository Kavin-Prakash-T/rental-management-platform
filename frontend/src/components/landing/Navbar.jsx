import { useState } from "react";
import { Menu, X, Phone } from "lucide-react";
import BrandLogoIcon from "../common/BrandLogoIcon.jsx";
import STATIC_BUSINESS_INFO from "../../config/businessInfo.js";

const NAV_LINKS = [
  { href: "#about", label: "About" },
  { href: "#services", label: "Services" },
  { href: "#products", label: "Equipment" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
];

const toTelHref = (phone) =>
  `tel:${String(phone || "").replace(/[^\d+]/g, "")}`;

export const Navbar = ({ business = STATIC_BUSINESS_INFO }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const brandName = business.businessName;
  const phone = business.phone;
  const telHref = toTelHref(phone);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <a
          href="#top"
          className="flex items-center gap-2.5 min-w-0 focus:outline-none"
        >
          <div className="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center shrink-0 shadow-2xs">
            <BrandLogoIcon className="w-5 h-5" />
          </div>
          <span className="text-sm sm:text-lg font-bold text-text-primary tracking-tight truncate">
            {brandName}
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 shrink-0"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-text-secondary hover:text-primary transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center shrink-0">
          <a
            href={telHref}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-medium transition-colors"
          >
            <Phone className="w-4 h-4" />
            <span>{phone}</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="md:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-slate-100 transition-colors shrink-0"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-white px-4 py-4 space-y-3">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-text-primary hover:bg-emerald-50 hover:text-primary transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="pt-2 border-t border-border">
            <a
              href={telHref}
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-medium transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>Call {phone}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
