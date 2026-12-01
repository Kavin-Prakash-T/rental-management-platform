import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { User, Phone, Mail, MapPin } from "lucide-react";
import Input from "../common/Input.jsx";
import Textarea from "../common/Textarea.jsx";
import Button from "../common/Button.jsx";
import { extractErrorMessage, extractValidationErrors } from "../../utils/errorHandler.js";

const buildDefaultValues = (customer) => ({
  name: customer?.name || "",
  phone: customer?.phone || "",
  email: customer?.email || "",
  address: {
    street: customer?.address?.street || "",
    city: customer?.address?.city || "",
    state: customer?.address?.state || "",
    pincode: customer?.address?.pincode || "",
  },
  notes: customer?.notes || "",
  isActive: customer ? Boolean(customer.isActive) : true,
});

export const CustomerForm = ({
  initialCustomer = null,
  onSubmitCustomer,
  onCancel,
}) => {
  const isEditing = Boolean(initialCustomer?._id);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: buildDefaultValues(initialCustomer),
  });

  useEffect(() => {
    reset(buildDefaultValues(initialCustomer));
  }, [initialCustomer, reset]);

  const onSubmit = async (data) => {
    setServerError("");

    const payload = {
      name: data.name.trim(),
      phone: data.phone.trim(),
      email: data.email ? data.email.trim() : "",
      address: {
        street: data.address.street.trim(),
        city: data.address.city.trim(),
        state: data.address.state.trim(),
        pincode: data.address.pincode.trim(),
      },
      notes: data.notes.trim(),
      isActive: Boolean(data.isActive),
    };

    try {
      await onSubmitCustomer(payload);
    } catch (err) {
      const msg = extractErrorMessage(err, "Failed to save customer.");
      setServerError(msg);

      const lowerMsg = msg.toLowerCase();
      if (lowerMsg.includes("phone")) {
        setError("phone", { type: "server", message: msg });
      }
      if (lowerMsg.includes("email")) {
        setError("email", { type: "server", message: msg });
      }

      const fieldErrors = extractValidationErrors(err);
      for (const fe of fieldErrors) {
        if (fe.field) {
          setError(fe.field, { type: "server", message: fe.message });
        }
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-danger font-medium">
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <Input
            label="Full Name"
            placeholder="e.g. Rajesh Events & Productions"
            icon={User}
            required
            error={errors.name?.message}
            {...register("name", {
              required: "Customer name is required",
              validate: (val) => {
                const len = val.trim().length;
                if (len < 2) return "Customer name must be at least 2 characters long";
                if (len > 100) return "Customer name cannot exceed 100 characters";
                return true;
              },
            })}
          />
        </div>

        <Input
          label="Phone Number"
          placeholder="+91 98765 43210"
          icon={Phone}
          required
          error={errors.phone?.message}
          helperText="Minimum 10 digits (used as primary unique identifier)"
          {...register("phone", {
            required: "Phone number is required",
            validate: (val) => {
              const trimmed = val.trim();
              if (trimmed.length < 10) return "Phone number must be at least 10 digits";
              if (trimmed.length > 20) return "Phone number cannot exceed 20 characters";
              if (!/^[+0-9\s\-()]+$/.test(trimmed)) {
                return "Phone number contains invalid characters";
              }
              return true;
            },
          })}
        />

        <Input
          label="Email Address"
          type="email"
          placeholder="client@example.com"
          icon={Mail}
          error={errors.email?.message}
          helperText="Optional; required to receive automated email invoices & reminders"
          {...register("email", {
            pattern: {
              value: /^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Invalid email address format",
            },
          })}
        />
      </div>

      <div className="pt-3 border-t border-border space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-text-primary uppercase tracking-wider">
          <MapPin className="w-3.5 h-3.5 text-primary" />
          <span>Billing & Event Address</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <Input
              label="Street Address"
              placeholder="42 Anna Salai, Teynampet"
              error={errors.address?.street?.message}
              {...register("address.street")}
            />
          </div>

          <Input
            label="City"
            placeholder="Chennai"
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
            placeholder="600018"
            error={errors.address?.pincode?.message}
            {...register("address.pincode", {
              pattern: {
                value: /^$|^[A-Za-z0-9\s-]{4,10}$/,
                message: "Enter a valid postal code",
              },
            })}
          />
        </div>
      </div>

      <Textarea
        label="Internal Notes"
        rows={3}
        placeholder="Preferred delivery instructions, VIP status, or event organizer details..."
        error={errors.notes?.message}
        helperText="Visible to admin staff only (max 1000 characters)"
        {...register("notes", {
          validate: (val) =>
            val.trim().length <= 1000 || "Notes cannot exceed 1000 characters",
        })}
      />

      <div className="p-3.5 rounded-lg border border-border bg-surface/60 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-text-primary">
            Active Customer Account
          </p>
          <p className="text-[11px] text-text-secondary mt-0.5">
            Inactive customers cannot be assigned to new rental bookings
          </p>
        </div>

        <input
          type="checkbox"
          aria-label="Active Customer Account"
          className="w-4 h-4 accent-primary rounded border-border cursor-pointer shrink-0"
          {...register("isActive")}
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          variant="primary"
          isLoading={isSubmitting}
        >
          {isEditing ? "Save Changes" : "Add Customer"}
        </Button>
      </div>
    </form>
  );
};

export default CustomerForm;
