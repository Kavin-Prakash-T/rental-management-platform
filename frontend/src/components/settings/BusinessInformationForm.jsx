import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Building2, Mail, Phone, Clock, MapPin, Save, RotateCcw } from "lucide-react";
import Input from "../common/Input.jsx";
import Button from "../common/Button.jsx";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const buildDefaultValues = (settings) => ({
  businessName: settings?.businessName || "",
  phone: settings?.phone || "",
  email: settings?.email || "",
  openingHours: settings?.openingHours || "",
  address: {
    street: settings?.address?.street || "",
    city: settings?.address?.city || "",
    state: settings?.address?.state || "",
    pincode: settings?.address?.pincode || "",
    country: settings?.address?.country || "India",
  },
});

export const BusinessInformationForm = ({
  settings,
  onSave,
  onDirtyChange,
}) => {
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    defaultValues: buildDefaultValues(settings),
  });

  useEffect(() => {
    reset(buildDefaultValues(settings));
  }, [settings, reset]);

  useEffect(() => {
    if (onDirtyChange) {
      onDirtyChange(isDirty);
    }
  }, [isDirty, onDirtyChange]);

  const onSubmit = async (data) => {
    setServerError("");

    const payload = {
      businessName: data.businessName.trim(),
      phone: data.phone.trim(),
      openingHours: data.openingHours.trim(),
      address: {
        street: data.address.street.trim(),
        city: data.address.city.trim(),
        state: data.address.state.trim(),
        pincode: data.address.pincode.trim(),
        country: data.address.country.trim() || "India",
      },
    };

    if (data.email && data.email.trim()) {
      payload.email = data.email.trim().toLowerCase();
    }

    try {
      await onSave(payload);
    } catch (err) {
      setServerError(extractErrorMessage(err, "Failed to update business information."));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-text-primary">
              Business Information
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Displayed on tax invoices, customer emails, and the public website
            </p>
          </div>
        </div>

        {isDirty && (
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
            Unsaved changes
          </span>
        )}
      </div>

      {serverError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-danger font-medium">
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <Input
            label="Business Name"
            placeholder="RentSphere Event Rentals"
            icon={Building2}
            required
            error={errors.businessName?.message}
            {...register("businessName", {
              required: "Business name is required",
              validate: (val) => val.trim().length > 0 || "Business name cannot be empty",
            })}
          />
        </div>

        <Input
          label="Business Phone"
          placeholder="+91 98765 43210"
          icon={Phone}
          error={errors.phone?.message}
          {...register("phone", {
            maxLength: { value: 25, message: "Phone number is too long" },
          })}
        />

        <Input
          label="Business Email"
          type="email"
          placeholder="admin@rentsphere.com"
          icon={Mail}
          error={errors.email?.message}
          helperText="Used as reply-to contact in customer notifications and public page"
          {...register("email", {
            pattern: {
              value: /^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Please provide a valid email address",
            },
          })}
        />

        <div className="md:col-span-2">
          <Input
            label="Opening Hours"
            placeholder="Mon-Sat: 9:00 AM - 8:00 PM, Sun: 10:00 AM - 4:00 PM"
            icon={Clock}
            error={errors.openingHours?.message}
            {...register("openingHours")}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-border space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-text-primary uppercase tracking-wider">
          <MapPin className="w-4 h-4 text-primary" />
          <span>Shop / Warehouse Address</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <Input
              label="Street Address"
              placeholder="123 Event Plaza, Industrial Estate"
              error={errors.address?.street?.message}
              {...register("address.street")}
            />
          </div>

          <Input
            label="City"
            placeholder="Coimbatore"
            error={errors.address?.city?.message}
            {...register("address.city")}
          />

          <Input
            label="State"
            placeholder="Tamil Nadu"
            error={errors.address?.state?.message}
            {...register("address.state")}
          />

          <Input
            label="Pincode"
            placeholder="641001"
            error={errors.address?.pincode?.message}
            {...register("address.pincode", {
              pattern: {
                value: /^$|^[A-Za-z0-9\s-]{4,10}$/,
                message: "Enter a valid postal code",
              },
            })}
          />

          <Input
            label="Country"
            placeholder="India"
            error={errors.address?.country?.message}
            {...register("address.country")}
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
        <Button
          type="button"
          variant="secondary"
          icon={RotateCcw}
          disabled={!isDirty || isSubmitting}
          onClick={() => {
            setServerError("");
            reset(buildDefaultValues(settings));
          }}
        >
          Reset
        </Button>

        <Button
          type="submit"
          variant="primary"
          icon={Save}
          disabled={!isDirty}
          isLoading={isSubmitting}
        >
          Save Business Info
        </Button>
      </div>
    </form>
  );
};

export default BusinessInformationForm;
