import { useState, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  Truck,
  Save,
  AlertCircle,
  MapPin,
  IndianRupee,
  Building2,
} from "lucide-react";
import Modal from "../common/Modal.jsx";
import Input from "../common/Input.jsx";
import Select from "../common/Select.jsx";
import Textarea from "../common/Textarea.jsx";
import Button from "../common/Button.jsx";
import transportService from "../../services/transportService.js";
import {
  formatCurrency,
  paiseToRupees,
  rupeesToPaise,
} from "../../utils/formatCurrency.js";
import { formatDateTime } from "../../utils/formatDate.js";
import {
  extractErrorMessage,
  extractValidationErrors,
} from "../../utils/errorHandler.js";

const toLocalDatetimeInput = (dateInput) => {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const buildDefaultValues = (record, defaultShopFeePaise = 0) => {
  const defaultScheduled = toLocalDatetimeInput(
    new Date(Date.now() + 2 * 60 * 60 * 1000)
  );
  return {
    booking: record?.booking?._id || record?.booking || "",
    serviceType: record?.serviceType || "delivery",
    providerName: record?.providerName || "",
    contactNumber: record?.contactNumber || "",
    vehicleNumber: record?.vehicleNumber || "",
    scheduledDate: record?.scheduledDate
      ? toLocalDatetimeInput(record.scheduledDate)
      : defaultScheduled,
    pickupAddress: {
      street: record?.pickupAddress?.street || "",
      city: record?.pickupAddress?.city || "",
      state: record?.pickupAddress?.state || "",
      pincode: record?.pickupAddress?.pincode || "",
    },
    deliveryAddress: {
      street: record?.deliveryAddress?.street || "",
      city: record?.deliveryAddress?.city || "",
      state: record?.deliveryAddress?.state || "",
      pincode: record?.deliveryAddress?.pincode || "",
    },
    paymentResponsibility: record?.paymentResponsibility || "shop_collected",
    transportationCostRupees: record
      ? paiseToRupees(record.transportationCost || 0)
      : 0,
    arrangementFeeRupees: record
      ? paiseToRupees(record.arrangementFee || 0)
      : paiseToRupees(defaultShopFeePaise || 0),
    paymentStatus: record?.paymentStatus || "pending",
    status: record?.status || "scheduled",
    notes: record?.notes || "",
  };
};

const TransportFormInner = ({
  initialRecord = null,
  bookings = [],
  defaultShopFeePaise = 0,
  onClose,
  onSuccess,
}) => {
  const isEditing = Boolean(initialRecord?._id);
  const [serverError, setServerError] = useState("");

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: buildDefaultValues(initialRecord, defaultShopFeePaise),
  });

  const watchedResponsibility = useWatch({
    control,
    name: "paymentResponsibility",
  });
  const watchedProviderCharge = useWatch({
    control,
    name: "transportationCostRupees",
  });
  const watchedArrangementFee = useWatch({
    control,
    name: "arrangementFeeRupees",
  });
  const watchedBookingId = useWatch({ control, name: "booking" });

  const providerChargePaise = Math.max(
    0,
    rupeesToPaise(watchedProviderCharge || 0)
  );
  const arrangementFeePaise = Math.max(
    0,
    rupeesToPaise(watchedArrangementFee || 0)
  );
  const isCustomerDirect = watchedResponsibility === "customer_direct";
  const shopCollectedTotalPaise = isCustomerDirect
    ? arrangementFeePaise
    : providerChargePaise + arrangementFeePaise;

  const bookingOptions = useMemo(() => {
    const opts = bookings
      .filter((b) => b.status !== "cancelled")
      .map((b) => ({
        value: b._id,
        label: `${b.bookingNumber} — ${b.customer?.name || "Customer"} (${b.status.toUpperCase()}) · ${formatDateTime(
          b.startDate
        )}`,
      }));

    if (
      isEditing &&
      initialRecord?.booking?._id &&
      !opts.some((o) => o.value === initialRecord.booking._id)
    ) {
      opts.unshift({
        value: initialRecord.booking._id,
        label: `${initialRecord.booking.bookingNumber} (${initialRecord.booking.status})`,
      });
    }
    return opts;
  }, [bookings, isEditing, initialRecord]);

  const selectedBooking = useMemo(
    () =>
      bookings.find((b) => b._id === watchedBookingId) ||
      initialRecord?.booking ||
      null,
    [bookings, watchedBookingId, initialRecord]
  );

  const handleBookingSelect = (e) => {
    const newId = e.target.value;
    setValue("booking", newId, { shouldValidate: true });
    if (!newId || isEditing) return;

    const matched = bookings.find((b) => b._id === newId);
    if (!matched) return;

    if (matched.startDate) {
      setValue("scheduledDate", toLocalDatetimeInput(matched.startDate));
    }
    if (matched.transportation?.deliveryAddress) {
      const addr = matched.transportation.deliveryAddress;
      if (addr.street) setValue("deliveryAddress.street", addr.street);
      if (addr.city) setValue("deliveryAddress.city", addr.city);
      if (addr.state) setValue("deliveryAddress.state", addr.state);
      if (addr.pincode) setValue("deliveryAddress.pincode", addr.pincode);
    }
    if (
      matched.transportation?.type &&
      ["delivery", "pickup", "both"].includes(matched.transportation.type)
    ) {
      setValue("serviceType", matched.transportation.type);
    }
  };

  const onSubmit = async (data) => {
    setServerError("");

    const parsedDate = new Date(data.scheduledDate);
    if (isNaN(parsedDate.getTime())) {
      setError("scheduledDate", {
        type: "manual",
        message: "Please provide a valid scheduled date & time",
      });
      return;
    }

    const cleanAddress = (addr = {}) => ({
      street: addr.street?.trim() || "",
      city: addr.city?.trim() || "",
      state: addr.state?.trim() || "",
      pincode: addr.pincode?.trim() || "",
    });

    const basePayload = {
      serviceType: data.serviceType || "delivery",
      providerName: data.providerName.trim(),
      contactNumber: data.contactNumber.trim(),
      vehicleNumber: data.vehicleNumber?.trim().toUpperCase() || "",
      pickupAddress: cleanAddress(data.pickupAddress),
      deliveryAddress: cleanAddress(data.deliveryAddress),
      scheduledDate: parsedDate.toISOString(),
      transportationCost: Math.max(
        0,
        rupeesToPaise(data.transportationCostRupees || 0)
      ),
      arrangementFee: Math.max(
        0,
        rupeesToPaise(data.arrangementFeeRupees || 0)
      ),
      paymentResponsibility: data.paymentResponsibility || "shop_collected",
      paymentStatus: data.paymentStatus || "pending",
      status: data.status || "scheduled",
      notes: data.notes?.trim() || "",
    };

    try {
      let res;
      if (isEditing) {
        res = await transportService.updateTransport(
          initialRecord._id,
          basePayload
        );
      } else {
        res = await transportService.createTransport({
          booking: data.booking,
          ...basePayload,
        });
      }

      if (onSuccess) {
        await onSuccess(res, isEditing);
      }
      onClose();
    } catch (err) {
      const msg = extractErrorMessage(
        err,
        "Failed to save external transportation record."
      );
      setServerError(msg);

      const fieldErrors = extractValidationErrors(err);
      for (const fe of fieldErrors) {
        if (fe.field) {
          setError(fe.field, { type: "server", message: fe.message });
        }
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {serverError && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-danger">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Booking & Service Type */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <Select
            label="Rental Booking"
            required
            placeholder="Select booking..."
            options={bookingOptions}
            disabled={isEditing}
            error={errors.booking?.message}
            helperText={
              selectedBooking
                ? `Customer: ${selectedBooking.customer?.name || "N/A"} · Booking Status: ${selectedBooking.status}`
                : "Select the rental booking linked to this transport arrangement"
            }
            {...register("booking", {
              required: "Please select a rental booking",
              onChange: handleBookingSelect,
            })}
          />
        </div>

        <Select
          label="Service Type"
          placeholder={null}
          options={[
            { value: "delivery", label: "Delivery to Venue" },
            { value: "pickup", label: "Return Pickup" },
            { value: "both", label: "Both Delivery & Pickup" },
          ]}
          {...register("serviceType")}
        />
      </div>

      {/* External Provider Details */}
      <div className="p-4 rounded-xl bg-surface/60 border border-border space-y-4">
        <p className="text-xs font-semibold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
          <Building2 className="w-3.5 h-3.5 text-primary" />
          External Logistics Provider & Vehicle
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="External Provider Name"
            placeholder="e.g., Sri Murugan Logistics"
            required
            error={errors.providerName?.message}
            {...register("providerName", {
              required: "Provider name is required",
              minLength: {
                value: 2,
                message: "Must be at least 2 characters",
              },
              maxLength: {
                value: 100,
                message: "Cannot exceed 100 characters",
              },
            })}
          />

          <Input
            label="Provider Contact Number"
            placeholder="+91 98765 43210"
            required
            error={errors.contactNumber?.message}
            {...register("contactNumber", {
              required: "Contact number is required",
              minLength: {
                value: 10,
                message: "Contact number must be at least 10 characters",
              },
              maxLength: {
                value: 20,
                message: "Cannot exceed 20 characters",
              },
              pattern: {
                value: /^[+0-9\s\-()]+$/,
                message: "Contains invalid phone characters",
              },
            })}
          />

          <Input
            label="Vehicle Number"
            placeholder="TN-09-AB-1234"
            error={errors.vehicleNumber?.message}
            helperText="Optional carrier registration"
            {...register("vehicleNumber", {
              maxLength: {
                value: 30,
                message: "Cannot exceed 30 characters",
              },
            })}
          />
        </div>
      </div>

      {/* Schedule & Addresses */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input
          label="Scheduled Date & Time"
          type="datetime-local"
          required
          error={errors.scheduledDate?.message}
          {...register("scheduledDate", {
            required: "Scheduled date and time is required",
          })}
        />

        <Select
          label="Logistics Status"
          placeholder={null}
          options={[
            { value: "scheduled", label: "Scheduled" },
            { value: "in_transit", label: "In Transit" },
            { value: "completed", label: "Completed" },
            ...(isEditing
              ? [{ value: "cancelled", label: "Cancelled" }]
              : []),
          ]}
          {...register("status")}
        />

        <Select
          label="Payment Settlement Status"
          placeholder={null}
          options={[
            { value: "pending", label: "Pending" },
            { value: "collected", label: "Collected from Customer" },
            { value: "paid_to_provider", label: "Paid to Provider" },
            { value: "completed", label: "Completed / Settled" },
            ...(isEditing
              ? [{ value: "cancelled", label: "Cancelled" }]
              : []),
          ]}
          {...register("paymentStatus")}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-surface/60 border border-border space-y-3">
          <p className="text-xs font-semibold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-600" />
            Pickup Address
          </p>
          <Input
            label="Street / Warehouse"
            placeholder="RentSphere Main Warehouse / Street"
            {...register("pickupAddress.street")}
          />
          <div className="grid grid-cols-3 gap-2.5">
            <Input
              label="City"
              placeholder="Chennai"
              {...register("pickupAddress.city")}
            />
            <Input
              label="State"
              placeholder="TN"
              {...register("pickupAddress.state")}
            />
            <Input
              label="Pincode"
              placeholder="600001"
              {...register("pickupAddress.pincode")}
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-surface/60 border border-border space-y-3">
          <p className="text-xs font-semibold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            Delivery Address
          </p>
          <Input
            label="Street / Venue"
            placeholder="Event venue / delivery street"
            {...register("deliveryAddress.street")}
          />
          <div className="grid grid-cols-3 gap-2.5">
            <Input
              label="City"
              placeholder="Chennai"
              {...register("deliveryAddress.city")}
            />
            <Input
              label="State"
              placeholder="TN"
              {...register("deliveryAddress.state")}
            />
            <Input
              label="Pincode"
              placeholder="600002"
              {...register("deliveryAddress.pincode")}
            />
          </div>
        </div>
      </div>

      {/* Financial Responsibility & Clear Fee Separation */}
      <div className="p-4 rounded-xl border border-border bg-card space-y-4">
        <p className="text-xs font-semibold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
          <IndianRupee className="w-3.5 h-3.5 text-primary" />
          External Carrier Cost vs. Shop Arrangement Revenue
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select
            label="Payment Responsibility"
            required
            placeholder={null}
            options={[
              {
                value: "shop_collected",
                label: "Shop Collects & Pays Provider (Pass-Through)",
              },
              {
                value: "customer_direct",
                label: "Customer Pays Provider Directly",
              },
            ]}
            {...register("paymentResponsibility")}
          />

          <Input
            label="External Provider Charge (₹)"
            type="number"
            step="0.01"
            min="0"
            error={errors.transportationCostRupees?.message}
            helperText={
              isCustomerDirect
                ? "Paid directly by customer to provider (non-revenue)"
                : "Pass-through charge payable to carrier"
            }
            {...register("transportationCostRupees", {
              valueAsNumber: true,
              min: { value: 0, message: "Charge cannot be negative" },
            })}
          />

          <Input
            label="Shop Arrangement Fee (₹)"
            type="number"
            step="0.01"
            min="0"
            error={errors.arrangementFeeRupees?.message}
            helperText="RentSphere coordination revenue"
            {...register("arrangementFeeRupees", {
              valueAsNumber: true,
              min: { value: 0, message: "Arrangement fee cannot be negative" },
            })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-lg bg-slate-50 border border-border text-xs">
          <div>
            <p className="text-text-secondary">
              {isCustomerDirect
                ? "Direct to External Provider"
                : "Pass-Through Payable to Provider"}
            </p>
            <p className="text-sm font-bold text-text-primary mt-0.5">
              {formatCurrency(providerChargePaise)}
            </p>
          </div>
          <div>
            <p className="text-text-secondary">Shop Arrangement Revenue</p>
            <p className="text-sm font-bold text-primary mt-0.5">
              {formatCurrency(arrangementFeePaise)}
            </p>
          </div>
          <div>
            <p className="text-text-secondary">Total Billed via Shop</p>
            <p className="text-sm font-bold text-text-primary mt-0.5">
              {formatCurrency(shopCollectedTotalPaise)}
            </p>
          </div>
        </div>
      </div>

      <Textarea
        label="Logistics & Coordination Notes"
        rows={2}
        placeholder="Gate access timing, loading dock notes, coordinator contact..."
        error={errors.notes?.message}
        {...register("notes", {
          maxLength: { value: 1000, message: "Notes cannot exceed 1000 characters" },
        })}
      />

      <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onClose}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          icon={isEditing ? Save : Truck}
          isLoading={isSubmitting}
        >
          {isEditing ? "Save Changes" : "Schedule External Transport"}
        </Button>
      </div>
    </form>
  );
};

export const TransportForm = ({
  isOpen,
  onClose,
  initialRecord = null,
  bookings = [],
  defaultShopFeePaise = 0,
  onSuccess,
}) => {
  const isEditing = Boolean(initialRecord?._id);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        isEditing
          ? "Update External Transportation"
          : "Arrange External Transportation"
      }
      description={
        isEditing
          ? "Edit external carrier details, addresses, charges, or status."
          : "Link an external transport provider to a rental booking and specify fee responsibility."
      }
      maxWidth="max-w-3xl"
    >
      {isOpen && (
        <TransportFormInner
          key={initialRecord?._id || "new-transport"}
          initialRecord={initialRecord}
          bookings={bookings}
          defaultShopFeePaise={defaultShopFeePaise}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </Modal>
  );
};

export default TransportForm;
