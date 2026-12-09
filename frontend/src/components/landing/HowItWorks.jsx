import { Search, PhoneCall, Truck, CheckCircle2 } from "lucide-react";

const STEPS = [
  {
    step: "01",
    icon: Search,
    title: "Browse Equipment & Rates",
    description:
      "Review our active equipment catalog by category and compare daily and hourly rental rates.",
  },
  {
    step: "02",
    icon: PhoneCall,
    title: "Call or Visit to Confirm Dates",
    description:
      "Speak with our booking desk by phone or in person to check stock availability for your event dates.",
  },
  {
    step: "03",
    icon: Truck,
    title: "Reserve & Arrange Logistics",
    description:
      "Confirm your booking with refundable security deposit details and arrange pickup or external venue delivery.",
  },
  {
    step: "04",
    icon: CheckCircle2,
    title: "Return Check-In & Deposit Refund",
    description:
      "Return the equipment after your event for physical inspection and prompt settlement of refundable deposits.",
  },
];

export const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
      className="py-12 sm:py-16 bg-surface border-b border-border"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">
            Simple Process
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            How Renting Works
          </h2>
          <p className="text-sm sm:text-base text-text-secondary">
            Straightforward booking and return workflow with direct human confirmation before your event.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white rounded-2xl border border-border p-5 sm:p-6 shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold font-mono text-primary bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                    Step {item.step}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-text-primary">
                  {item.title}
                </h3>

                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
