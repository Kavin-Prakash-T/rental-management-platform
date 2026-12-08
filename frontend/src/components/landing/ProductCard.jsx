import { Phone, ArrowRight } from "lucide-react";
import { formatCurrency } from "../../utils/formatCurrency.js";

const CONDITION_BADGES = {
  new: { label: "New Condition", classes: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  good: { label: "Good Condition", classes: "bg-slate-100 text-slate-700 border-slate-200" },
  fair: { label: "Fair Condition", classes: "bg-amber-50 text-amber-700 border-amber-200" },
  poor: { label: "Serviceable", classes: "bg-slate-100 text-slate-600 border-slate-200" },
};

const toTelHref = (phone) => {
  if (!phone) return "";
  const cleaned = String(phone).replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : "";
};

export const ProductCard = ({ product, businessPhone = "" }) => {
  if (!product) return null;

  const conditionCfg = CONDITION_BADGES[product.condition] || CONDITION_BADGES.good;
  const telHref = toTelHref(businessPhone);

  return (
    <article className="bg-white rounded-2xl border border-border p-5 shadow-2xs flex flex-col justify-between gap-4 hover:border-emerald-300 transition-colors">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-icon-bg text-primary border border-emerald-200">
            {product.category?.name || "Equipment"}
          </span>

          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${conditionCfg.classes}`}
          >
            {conditionCfg.label}
          </span>
        </div>

        <div>
          <h3 className="text-base font-bold text-text-primary leading-snug">
            {product.name}
          </h3>
          {product.sku && (
            <p className="text-xs font-mono text-text-secondary mt-0.5">
              SKU: {product.sku}
            </p>
          )}
        </div>

        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed line-clamp-3">
          {product.description?.trim()
            ? product.description
            : "Available for event and commercial rentals. Contact us to check availability for your dates."}
        </p>
      </div>

      <div className="pt-3 border-t border-border space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium text-text-secondary uppercase tracking-wider">
              Daily Rate
            </p>
            <p className="text-lg font-bold text-primary">
              {formatCurrency(product.dailyRate || 0)}
              <span className="text-xs font-normal text-text-secondary">
                {" "}
                / day
              </span>
            </p>
          </div>

          {product.hourlyRate > 0 && (
            <div className="text-right">
              <p className="text-[11px] font-medium text-text-secondary uppercase tracking-wider">
                Hourly Rate
              </p>
              <p className="text-sm font-semibold text-text-primary">
                {formatCurrency(product.hourlyRate)}
                <span className="text-xs font-normal text-text-secondary">
                  {" "}
                  / hr
                </span>
              </p>
            </div>
          )}
        </div>

        {telHref ? (
          <a
            href={telHref}
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-primary/30 bg-emerald-50/50 hover:bg-primary hover:text-white text-primary text-xs font-semibold transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call to Check Availability</span>
          </a>
        ) : (
          <a
            href="#contact"
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-border hover:border-primary hover:text-primary text-text-primary text-xs font-semibold transition-colors"
          >
            <span>Inquire for Dates</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </article>
  );
};

export default ProductCard;
