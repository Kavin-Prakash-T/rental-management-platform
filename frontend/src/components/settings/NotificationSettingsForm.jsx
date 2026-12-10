import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Bell, Save, RotateCcw } from "lucide-react";
import Input from "../common/Input.jsx";
import Button from "../common/Button.jsx";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const buildDefaultValues = (settings) => ({
  returnReminderPreferences: {
    enabled: settings?.returnReminderPreferences?.enabled ?? true,
    remindDaysBefore: settings?.returnReminderPreferences?.remindDaysBefore ?? 1,
    reminderHourIST: settings?.returnReminderPreferences?.reminderHourIST ?? 9,
  },
});

export const NotificationSettingsForm = ({
  settings,
  onSave,
  onDirtyChange,
}) => {
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    defaultValues: buildDefaultValues(settings),
  });

  const remindersEnabled = useWatch({
    control,
    name: "returnReminderPreferences.enabled",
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
      returnReminderPreferences: {
        enabled: Boolean(data.returnReminderPreferences.enabled),
        remindDaysBefore: Math.max(
          0,
          parseInt(data.returnReminderPreferences.remindDaysBefore, 10) || 0
        ),
        reminderHourIST: Math.min(
          23,
          Math.max(0, parseInt(data.returnReminderPreferences.reminderHourIST, 10) || 0)
        ),
      },
    };

    try {
      await onSave(payload);
    } catch (err) {
      setServerError(extractErrorMessage(err, "Failed to update reminder preferences."));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-text-primary">
              Customer Return Reminder Preferences
            </h3>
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

      <div className="p-4 rounded-xl border border-border bg-surface/60 flex items-center justify-between gap-4">
        <p className="text-sm font-semibold text-text-primary">
          Enable Automated Return Reminders
        </p>

        <input
          type="checkbox"
          aria-label="Enable Automated Return Reminders"
          className="w-5 h-5 accent-primary rounded border-border cursor-pointer shrink-0"
          {...register("returnReminderPreferences.enabled")}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Input
          label="Remind Days Before Return"
          type="number"
          min="0"
          step="1"
          disabled={!remindersEnabled}
          required
          error={errors.returnReminderPreferences?.remindDaysBefore?.message}
          {...register("returnReminderPreferences.remindDaysBefore", {
            required: "Days before return is required",
            valueAsNumber: true,
            min: { value: 0, message: "Cannot be negative" },
            validate: (val) =>
              Number.isInteger(val) || "Must be a whole integer number of days",
          })}
        />

        <Input
          label="Reminder Hour (IST, 0–23)"
          type="number"
          min="0"
          max="23"
          step="1"
          disabled={!remindersEnabled}
          required
          error={errors.returnReminderPreferences?.reminderHourIST?.message}
          {...register("returnReminderPreferences.reminderHourIST", {
            required: "Reminder hour is required",
            valueAsNumber: true,
            min: { value: 0, message: "Hour must be between 0 and 23" },
            max: { value: 23, message: "Hour must be between 0 and 23" },
            validate: (val) =>
              Number.isInteger(val) || "Must be a whole hour (0-23)",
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
          Save Reminder Settings
        </Button>
      </div>
    </form>
  );
};

export default NotificationSettingsForm;
