import { useState, useMemo } from "react";
import { User, Phone, Mail, Search } from "lucide-react";

export const CustomerSelector = ({
  customers = [],
  value = "",
  onChange,
  error,
  disabled = false,
  selectedCustomerData = null,
}) => {
  const [filterText, setFilterText] = useState("");

  const filteredCustomers = useMemo(() => {
    const term = filterText.trim().toLowerCase();
    if (!term) return customers;
    return customers.filter(
      (c) =>
        c.name?.toLowerCase().includes(term) ||
        c.phone?.toLowerCase().includes(term) ||
        c.email?.toLowerCase().includes(term)
    );
  }, [customers, filterText]);

  const selectedCustomer = useMemo(() => {
    return (
      customers.find((c) => c._id === value) ||
      (selectedCustomerData?._id === value ? selectedCustomerData : null)
    );
  }, [customers, value, selectedCustomerData]);

  return (
    <div className="space-y-3">
      {!disabled && (
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-text-secondary absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter active customers by name, phone, or email..."
            className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-border bg-surface text-xs text-text-primary placeholder:text-slate-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-emerald-200 transition-colors"
          />
        </div>
      )}

      <div>
        <label
          htmlFor="booking-customer"
          className="block text-xs font-semibold text-text-primary mb-1.5"
        >
          Customer <span className="text-danger">*</span>
        </label>

        <select
          id="booking-customer"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={`w-full rounded-lg border bg-card text-sm text-text-primary px-3 py-2 focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors ${
            error
              ? "border-danger focus:border-danger focus:ring-red-200"
              : "border-border focus:border-primary focus:ring-emerald-200"
          }`}
        >
          <option value="">
            {customers.length === 0 && !selectedCustomer
              ? "No active customers available"
              : "Select a customer"}
          </option>
          {selectedCustomer &&
            !filteredCustomers.some((c) => c._id === selectedCustomer._id) && (
              <option value={selectedCustomer._id}>
                {selectedCustomer.name} ({selectedCustomer.phone})
              </option>
            )}
          {filteredCustomers.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name} — {c.phone}
            </option>
          ))}
        </select>

        {error && <p className="text-xs text-danger font-medium mt-1">{error}</p>}
      </div>

      {selectedCustomer && (
        <div className="p-3.5 rounded-lg border border-border bg-surface/60 flex flex-wrap items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-text-primary">
            <User className="w-3.5 h-3.5 text-primary" />
            {selectedCustomer.name}
          </span>
          <span className="inline-flex items-center gap-1.5 text-text-secondary">
            <Phone className="w-3.5 h-3.5" />
            {selectedCustomer.phone}
          </span>
          {selectedCustomer.email && (
            <span className="inline-flex items-center gap-1.5 text-text-secondary">
              <Mail className="w-3.5 h-3.5" />
              {selectedCustomer.email}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomerSelector;
