import { Package, Truck, Receipt, Layers } from "lucide-react";

const SERVICE_PILLARS = [
  {
    icon: Package,
    title: "Flexible Daily & Hourly Equipment Rentals",
    description:
      "Rent maintained equipment priced clearly on daily or hourly schedules to match event durations.",
  },
  {
    icon: Truck,
    title: "Coordinated Delivery & Return Pickup",
    description:
      "Request external logistics arrangement for venue delivery and post-event pickup through our booking desk.",
  },
  {
    icon: Receipt,
    title: "Itemized Invoicing & Transparent Deposits",
    description:
      "Receive itemized invoices covering equipment rates, GST where applicable, and refundable security deposits.",
  },
];

export const Services = ({ categories = [] }) => {
  return (
    <section id="services" className="py-12 sm:py-16 bg-surface border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">
            Our Services
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            Equipment Rental Services
          </h2>
          <p className="text-sm sm:text-base text-text-secondary">
            Practical rental coordination tailored for events, productions, and commercial gatherings.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {SERVICE_PILLARS.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.title}
                className="bg-white p-5 sm:p-6 rounded-2xl border border-border shadow-2xs space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-text-primary">
                  {service.title}
                </h3>
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                  {service.description}
                </p>
              </div>
            );
          })}
        </div>

        {categories.length > 0 && (
          <div className="bg-white p-6 rounded-2xl border border-border shadow-2xs space-y-4">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
                Active Equipment Categories
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {categories.map((cat) => (
                <a
                  key={cat._id}
                  href="#products"
                  className="p-3.5 rounded-xl border border-border bg-surface/50 hover:border-primary/50 hover:bg-emerald-50/40 transition-colors"
                >
                  <p className="text-sm font-semibold text-text-primary">
                    {cat.name}
                  </p>
                  {cat.description && (
                    <p className="text-xs text-text-secondary mt-1 line-clamp-2">
                      {cat.description}
                    </p>
                  )}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Services;
