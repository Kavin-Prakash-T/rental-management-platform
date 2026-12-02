import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { Truck, ShieldCheck, StickyNote, Save, CheckCircle } from "lucide-react";
import Input from "../common/Input.jsx";
import Select from "../common/Select.jsx";
import Textarea from "../common/Textarea.jsx";
import Button from "../common/Button.jsx";
import CustomerSelector from "./CustomerSelector.jsx";
import RentalDateSelector from "./RentalDateSelector.jsx";
import EquipmentSelector from "./EquipmentSelector.jsx";
import AvailabilityIndicator from "./AvailabilityIndicator.jsx";
import BookingSummary from "./BookingSummary.jsx";
import inventoryService from "../../services/inventoryService.js";
import { paiseToRupees, rupeesToPaise } from "../../utils/formatCurrency.js";
import { extractErrorMessage, extractValidationErrors } from "../../utils/errorHandler.js";

const toLocalDatetimeInput = (dateInput) => {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const getDefaultDates = () => {
  const now = new Date();
  const start = new Date(now.getTime() + 60 * 60 * 1000);
  start.setMinutes(0, 0, 0);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return {
    startDate: toLocalDatetimeInput(start),
    endDate: toLocalDatetimeInput(end),
  };
};

const buildDefaultValues = (booking) => {
  const defaultDates = getDefaultDates();
  return {
    customer: booking?.customer?._id || booking?.customer || "",
    startDate: booking?.startDate
      ? toLocalDatetimeInput(booking.startDate)
      : defaultDates.startDate,
    endDate: booking?.endDate
      ? toLocalDatetimeInput(booking.endDate)
      : defaultDates.endDate,
    rentalType: booking?.rentalType || "daily",
    items:
      Array.isArray(booking?.items) && booking.items.length > 0
        ? booking.items.map((it) => ({
            product: it.product?._id || it.product || "",
            quantity: it.quantity || 1,
          }))
        : [{ product: "", quantity: 1 }],
    discountRupees: booking ? paiseToRupees(booking.discount || 0) : 0,
    overrideDeposit: booking ? true : false,
    refundableDepositRupees: booking
      ? paiseToRupees(booking.refundableDeposit || 0)
      : 0,
    transportationRequired: Boolean(booking?.transportation?.required),
    transportationType:
      booking?.transportation?.type && booking.transportation.type !== "none"
        ? booking.transportation.type
        : "delivery",
    transportationFeeRupees: booking?.transportation?.fee
      ? paiseToRupees(booking.transportation.fee)
      : 0,
    deliveryAddress: {
      street: booking?.transportation?.deliveryAddress?.street || "",
      city: booking?.transportation?.deliveryAddress?.city || "",
      state: booking?.transportation?.deliveryAddress?.state || "",
      pincode: booking?.transportation?.deliveryAddress?.pincode || "",
    },
    notes: booking?.notes || "",
  };
};

export const BookingForm = ({
  initialBooking = null,
  customers = [],
  products = [],
  settings = null,
  onSubmitBooking,
  onCancel,
}) => {
  const isEditing = Boolean(initialBooking?._id);
  const [serverError, setServerError] = useState("");
  const [submitMode, setSubmitMode] = useState("draft");

  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [availabilityResult, setAvailabilityResult] = useState(null);
  const [availabilityError, setAvailabilityError] = useState(null);
  const requestCounterRef = useRef(0);
  const abortControllerRef = useRef(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: buildDefaultValues(initialBooking),
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  useEffect(() => {
    if (initialBooking) {
      reset(buildDefaultValues(initialBooking));
    }
  }, [initialBooking, reset]);

  const watched = useWatch({ control });
  const startDate = watched.startDate || "";
  const endDate = watched.endDate || "";
  const rentalType = watched.rentalType || "daily";
  const watchedItems = useMemo(() => watched.items || [], [watched.items]);
  const overrideDeposit = Boolean(watched.overrideDeposit);
  const transportationRequired = Boolean(watched.transportationRequired);

  const validDateWindow = useMemo(() => {
    if (!startDate || !endDate) return false;
    const s = new Date(startDate);
    const e = new Date(endDate);
    return !isNaN(s.getTime()) && !isNaN(e.getTime()) && e > s;
  }, [startDate, endDate]);

  const validItemsForCheck = useMemo(() => {
    return watchedItems
      .filter((i) => i?.product && Number(i.quantity) >= 1)
      .map((i) => ({
        product: i.product,
        quantity: parseInt(i.quantity, 10),
      }));
  }, [watchedItems]);

  const canCheckAvailability = validDateWindow && validItemsForCheck.length > 0;

  const runAvailabilityCheck = useCallback(async () => {
    if (!validDateWindow || validItemsForCheck.length === 0) {
      setAvailabilityResult(null);
      setAvailabilityError(null);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const currentReqId = ++requestCounterRef.current;
    setIsCheckingAvailability(true);
    setAvailabilityError(null);

    try {
      const res = await inventoryService.checkAvailability(
        {
          startDate: new Date(startDate).toISOString(),
          endDate: new Date(endDate).toISOString(),
          items: validItemsForCheck,
        },
        controller.signal
      );

      if (currentReqId !== requestCounterRef.current) return;
      setAvailabilityResult(res.data || null);
    } catch (err) {
      if (err.name === "CanceledError" || err.name === "AbortError") return;
      if (currentReqId !== requestCounterRef.current) return;
      setAvailabilityError(
        extractErrorMessage(err, "Failed to verify equipment availability.")
      );
      setAvailabilityResult(null);
    } finally {
      if (currentReqId === requestCounterRef.current) {
        setIsCheckingAvailability(false);
      }
    }
  }, [validDateWindow, validItemsForCheck, startDate, endDate]);

  useEffect(() => {
    if (!canCheckAvailability) {
      return;
    }

    const timer = setTimeout(() => {
      runAvailabilityCheck();
    }, 350);

    return () => {
      clearTimeout(timer);
    };
  }, [canCheckAvailability, runAvailabilityCheck]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const effectiveAvailabilityResult = canCheckAvailability ? availabilityResult : null;
  const effectiveAvailabilityError = canCheckAvailability ? availabilityError : null;

  const availabilityMap = useMemo(() => {
    const map = {};
    if (effectiveAvailabilityResult?.items) {
      for (const item of effectiveAvailabilityResult.items) {
        map[item.product] = item;
      }
    }
    return map;
  }, [effectiveAvailabilityResult]);

  const productMap = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      map.set(p._id, p);
    }
    return map;
  }, [products]);

  const estimate = useMemo(() => {
    let duration = 0;
    if (validDateWindow) {
      const diffMs = new Date(endDate).getTime() - new Date(startDate).getTime();
      duration =
        rentalType === "hourly"
          ? Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)))
          : Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    }

    const itemLines = [];
    let subtotal = 0;

    for (const it of watchedItems) {
      const prod = productMap.get(it?.product);
      const qty = Math.max(0, parseInt(it?.quantity, 10) || 0);
      if (!prod || qty <= 0) continue;

      const appliedRate =
        rentalType === "hourly"
          ? prod.hourlyRate > 0
            ? prod.hourlyRate
            : Math.ceil((prod.dailyRate || 0) / 24)
          : prod.dailyRate || 0;

      const lineSubtotal = qty * appliedRate * (duration || 1);
      subtotal += lineSubtotal;
      itemLines.push({
        name: prod.name,
        quantity: qty,
        subtotal: lineSubtotal,
      });
    }

    const discountPaise = Math.min(
      subtotal,
      Math.max(0, rupeesToPaise(watched.discountRupees || 0))
    );
    const taxableAmount = Math.max(0, subtotal - discountPaise);

    const taxEnabled = settings?.taxConfig?.enabled !== false;
    const taxRate = taxEnabled ? 18 : 0;
    const totalTax = taxEnabled ? Math.round((taxableAmount * 18) / 100) : 0;

    const transportationFee = transportationRequired
      ? Math.max(0, rupeesToPaise(watched.transportationFeeRupees || 0))
      : 0;

    let refundableDeposit = 0;
    if (overrideDeposit) {
      refundableDeposit = Math.max(
        0,
        rupeesToPaise(watched.refundableDepositRupees || 0)
      );
    } else if (settings?.depositConfig) {
      if (settings.depositConfig.type === "percentage") {
        refundableDeposit = Math.round(
          (taxableAmount * (settings.depositConfig.value || 20)) / 100
        );
      } else {
        refundableDeposit = settings.depositConfig.value || 0;
      }
    }

    const totalAmount =
      taxableAmount + totalTax + transportationFee + refundableDeposit;

    return {
      duration,
      subtotal,
      discount: discountPaise,
      taxableAmount,
      taxRate,
      totalTax,
      transportationFee,
      refundableDeposit,
      totalAmount,
      itemLines,
    };
  }, [
    validDateWindow,
    startDate,
    endDate,
    rentalType,
    watchedItems,
    productMap,
    watched.discountRupees,
    watched.transportationFeeRupees,
    watched.refundableDepositRupees,
    transportationRequired,
    overrideDeposit,
    settings,
  ]);

  const submitForm = async (data, shouldConfirm = false) => {
    setServerError("");

    if (!data.customer) {
      setError("customer", { type: "manual", message: "Please select a customer" });
      return;
    }

    const sDate = new Date(data.startDate);
    const eDate = new Date(data.endDate);
    if (isNaN(sDate.getTime())) {
      setError("startDate", { type: "manual", message: "Invalid start date" });
      return;
    }
    if (isNaN(eDate.getTime()) || eDate <= sDate) {
      setError("endDate", {
        type: "manual",
        message: "End date must be strictly after start date",
      });
      return;
    }

    const cleanItems = (data.items || [])
      .filter((i) => i.product && Number(i.quantity) >= 1)
      .map((i) => ({
        product: i.product,
        quantity: parseInt(i.quantity, 10),
      }));

    if (cleanItems.length === 0) {
      setError("items.root", {
        type: "manual",
        message: "At least one equipment item is required",
      });
      return;
    }

    const payload = {
      ...(isEditing ? {} : { customer: data.customer }),
      startDate: sDate.toISOString(),
      endDate: eDate.toISOString(),
      rentalType: data.rentalType,
      items: cleanItems,
      discount: Math.max(0, rupeesToPaise(data.discountRupees || 0)),
      transportation: data.transportationRequired
        ? {
            required: true,
            type: data.transportationType || "delivery",
            fee: Math.max(0, rupeesToPaise(data.transportationFeeRupees || 0)),
            deliveryAddress: {
              street: data.deliveryAddress?.street?.trim() || "",
              city: data.deliveryAddress?.city?.trim() || "",
              state: data.deliveryAddress?.state?.trim() || "",
              pincode: data.deliveryAddress?.pincode?.trim() || "",
            },
          }
        : {
            required: false,
            type: "none",
            fee: 0,
            deliveryAddress: {},
          },
      notes: data.notes?.trim() || "",
      ...(isEditing ? {} : { confirm: Boolean(shouldConfirm) }),
    };

    if (data.overrideDeposit) {
      payload.refundableDeposit = Math.max(
        0,
        rupeesToPaise(data.refundableDepositRupees || 0)
      );
    }

    try {
      await onSubmitBooking(payload, shouldConfirm);
    } catch (err) {
      const msg = extractErrorMessage(err, "Failed to save booking.");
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
    <form
      onSubmit={handleSubmit((data) => submitForm(data, submitMode === "confirm"))}
      className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start"
      noValidate
    >
      <div className="xl:col-span-2 space-y-6">
        {serverError && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-danger font-medium">
            {serverError}
          </div>
        )}

        <section className="bg-card rounded-xl border border-border shadow-2xs p-6 space-y-4">
          <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider border-b border-border pb-3">
            1. Customer Selection
          </h3>

          <CustomerSelector
            customers={customers}
            value={watched.customer || ""}
            selectedCustomerData={initialBooking?.customer}
            disabled={isEditing}
            error={errors.customer?.message}
            onChange={(val) => {
              setValue("customer", val, { shouldValidate: true });
              clearErrors("customer");
            }}
          />
          {isEditing && (
            <p className="text-[11px] text-text-secondary">
              Customer assignment cannot be changed on an existing booking.
            </p>
          )}
        </section>

        <section className="bg-card rounded-xl border border-border shadow-2xs p-6 space-y-4">
          <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider border-b border-border pb-3">
            2. Rental Period & Billing Type
          </h3>

          <RentalDateSelector
            startDate={startDate}
            endDate={endDate}
            rentalType={rentalType}
            startError={errors.startDate?.message}
            endError={errors.endDate?.message}
            onStartDateChange={(val) => {
              setValue("startDate", val, { shouldValidate: true });
              clearErrors(["startDate", "endDate"]);
            }}
            onEndDateChange={(val) => {
              setValue("endDate", val, { shouldValidate: true });
              clearErrors("endDate");
            }}
            onRentalTypeChange={(val) => setValue("rentalType", val)}
          />
        </section>

        <section className="bg-card rounded-xl border border-border shadow-2xs p-6 space-y-5">
          <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider border-b border-border pb-3">
            3. Equipment Items & Availability Verification
          </h3>

          <EquipmentSelector
            fields={fields}
            products={products}
            rentalType={rentalType}
            availabilityMap={availabilityMap}
            register={register}
            errors={errors}
            watchItems={watchedItems}
            onAddItem={() => append({ product: "", quantity: 1 })}
            onRemoveItem={(idx) => remove(idx)}
          />

          <AvailabilityIndicator
            isChecking={isCheckingAvailability}
            availabilityResult={effectiveAvailabilityResult}
            availabilityError={effectiveAvailabilityError}
            onRecheck={runAvailabilityCheck}
            canCheck={canCheckAvailability}
            isConfirmedEdit={initialBooking?.status === "confirmed"}
          />
        </section>

        <section className="bg-card rounded-xl border border-border shadow-2xs p-6 space-y-5">
          <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider border-b border-border pb-3">
            4. Deposit, Discount, Transportation & Notes
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Booking Discount (₹)"
              type="number"
              step="0.01"
              min="0"
              error={errors.discountRupees?.message}
              helperText="Optional discount applied before GST"
              {...register("discountRupees", {
                valueAsNumber: true,
                min: { value: 0, message: "Discount cannot be negative" },
              })}
            />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-text-primary inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                  Refundable Security Deposit (₹)
                </label>

                <label className="inline-flex items-center gap-1.5 text-xs text-text-secondary cursor-pointer">
                  <input
                    type="checkbox"
                    className="accent-primary rounded cursor-pointer"
                    {...register("overrideDeposit")}
                  />
                  Custom amount
                </label>
              </div>

              <Input
                type="number"
                step="0.01"
                min="0"
                disabled={!overrideDeposit}
                placeholder="Shop default used automatically"
                error={errors.refundableDepositRupees?.message}
                helperText={
                  overrideDeposit
                    ? "Overrides default shop deposit configuration"
                    : "Shop default deposit rule applied automatically by backend"
                }
                {...register("refundableDepositRupees", {
                  valueAsNumber: true,
                  min: { value: 0, message: "Deposit cannot be negative" },
                })}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-border space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-text-primary uppercase tracking-wider">
                <Truck className="w-4 h-4 text-primary" />
                <span>Transportation & Delivery</span>
              </div>

              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-text-primary">
                <input
                  type="checkbox"
                  className="w-4 h-4 accent-primary rounded cursor-pointer"
                  {...register("transportationRequired")}
                />
                Transportation Required
              </label>
            </div>

            {transportationRequired && (
              <div className="p-4 rounded-xl border border-border bg-surface/60 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    label="Service Type"
                    placeholder={null}
                    options={[
                      { value: "delivery", label: "Delivery Only" },
                      { value: "pickup", label: "Pickup Only" },
                      { value: "both", label: "Both Delivery & Pickup" },
                    ]}
                    {...register("transportationType")}
                  />

                  <Input
                    label="Transportation Arrangement Fee (₹)"
                    type="number"
                    step="0.01"
                    min="0"
                    error={errors.transportationFeeRupees?.message}
                    {...register("transportationFeeRupees", {
                      valueAsNumber: true,
                      min: { value: 0, message: "Fee cannot be negative" },
                    })}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Input
                      label="Delivery Street / Venue Address"
                      placeholder="Venue name, street address"
                      {...register("deliveryAddress.street")}
                    />
                  </div>
                  <Input
                    label="City"
                    placeholder="Chennai"
                    {...register("deliveryAddress.city")}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="State"
                      placeholder="Tamil Nadu"
                      {...register("deliveryAddress.state")}
                    />
                    <Input
                      label="Pincode"
                      placeholder="600001"
                      {...register("deliveryAddress.pincode")}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-border">
            <Textarea
              label="Booking Notes"
              rows={3}
              placeholder="Event setup schedule, venue contact person, cable requirements..."
              helperText="Optional internal booking notes (max 1000 characters)"
              error={errors.notes?.message}
              {...register("notes", {
                validate: (val) =>
                  val.trim().length <= 1000 || "Notes cannot exceed 1000 characters",
              })}
            />
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>

          {isEditing ? (
            <Button
              type="submit"
              variant="primary"
              icon={Save}
              isLoading={isSubmitting}
            >
              Save Booking Changes
            </Button>
          ) : (
            <>
              <Button
                type="submit"
                variant="outline"
                icon={StickyNote}
                isLoading={isSubmitting && submitMode === "draft"}
                disabled={isSubmitting}
                onClick={() => setSubmitMode("draft")}
              >
                Save as Draft
              </Button>

              <Button
                type="submit"
                variant="primary"
                icon={CheckCircle}
                isLoading={isSubmitting && submitMode === "confirm"}
                disabled={isSubmitting}
                onClick={() => setSubmitMode("confirm")}
              >
                Confirm & Reserve Stock
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="xl:col-span-1">
        <BookingSummary
          estimate={estimate}
          rentalType={rentalType}
          isEditing={isEditing}
          authoritativeBooking={initialBooking}
        />
      </div>
    </form>
  );
};

export default BookingForm;
