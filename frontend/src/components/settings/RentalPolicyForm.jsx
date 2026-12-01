import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FileText, Save, RotateCcw } from "lucide-react";
import Textarea from "../common/Textarea.jsx";
import Button from "../common/Button.jsx";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const buildDefaultValues = (settings) => ({
  rentalPolicies: {
    termsAndConditions: settings?.rentalPolicies?.termsAndConditions || "",
    cancellationPolicy: settings?.rentalPolicies?.cancellationPolicy || "",
    damagePolicy: settings?.rentalPolicies?.damagePolicy || "",
  },
});

export const RentalPolicyForm = ({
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
      rentalPolicies: {
        termsAndConditions: data.rentalPolicies.termsAndConditions.trim(),
        cancellationPolicy: data.rentalPolicies.cancellationPolicy.trim(),
        damagePolicy: data.rentalPolicies.damagePolicy.trim(),
      },
    };

    try {
      await onSave(payload);
    } catch (err) {
      setServerError(extractErrorMessage(err, "Failed to update rental policies."));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-text-primary">
              Rental Policies & Terms
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Published on the public website and referenced by the public AI FAQ assistant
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

      <div className="space-y-5">
        <Textarea
          label="Terms and Conditions"
          rows={4}
          placeholder="Equipment must be returned in good working condition..."
          error={errors.rentalPolicies?.termsAndConditions?.message}
          {...register("rentalPolicies.termsAndConditions", {
            required: "Terms and conditions cannot be empty",
          })}
        />

        <Textarea
          label="Cancellation Policy"
          rows={3}
          placeholder="Cancellations made 48 hours prior to the event..."
          error={errors.rentalPolicies?.cancellationPolicy?.message}
          {...register("rentalPolicies.cancellationPolicy", {
            required: "Cancellation policy cannot be empty",
          })}
        />

        <Textarea
          label="Damage & Loss Policy"
          rows={3}
          placeholder="Any damage or loss to the equipment will be deducted..."
          error={errors.rentalPolicies?.damagePolicy?.message}
          {...register("rentalPolicies.damagePolicy", {
            required: "Damage policy cannot be empty",
          })}
        />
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
          Save Policies
        </Button>
      </div>
    </form>
  );
};

export default RentalPolicyForm;
