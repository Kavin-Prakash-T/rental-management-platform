import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { KeyRound, Lock, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth.js";
import Button from "../../components/common/Button.jsx";
import Input from "../../components/common/Input.jsx";
import PageHeader from "../../components/common/PageHeader.jsx";
import { extractErrorMessage } from "../../utils/errorHandler.js";

export const ChangePassword = () => {
  const { changePassword } = useAuth();
  const navigate = useNavigate();
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const onSubmit = async (data) => {
    setServerError("");
    try {
      const res = await changePassword(data.currentPassword, data.newPassword);
      if (res.success) {
        toast.success("Password changed! Please log in again.");
        navigate("/admin/login", { replace: true });
      }
    } catch (err) {
      const message = extractErrorMessage(err, "Failed to update password.");
      setServerError(message);
      toast.error(message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 sm:p-8">
      <PageHeader
        title="Change Password"
        subtitle="Update your administrator credentials. You will need to log in again after changing."
        breadcrumbs={
          <span>Admin &gt; Settings &gt; Security</span>
        }
      />

      <div className="bg-card rounded-xl border border-border p-6 shadow-xs">
        {serverError && (
          <div className="mb-6 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-danger font-medium">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="relative">
            <Input
              label="Current Password"
              type={showCurrent ? "text" : "password"}
              placeholder="Enter current password"
              icon={Lock}
              autoComplete="current-password"
              required
              error={errors.currentPassword?.message}
              {...register("currentPassword", {
                required: "Current password is required",
              })}
            />
            <button
              type="button"
              onClick={() => setShowCurrent((p) => !p)}
              className="absolute right-3 top-8 text-text-secondary hover:text-text-primary p-1 focus:outline-none"
              aria-label={showCurrent ? "Hide password" : "Show password"}
            >
              {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <div className="relative">
            <Input
              label="New Password"
              type={showNew ? "text" : "password"}
              placeholder="At least 6 characters"
              icon={KeyRound}
              autoComplete="new-password"
              required
              error={errors.newPassword?.message}
              {...register("newPassword", {
                required: "New password is required",
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters long",
                },
              })}
            />
            <button
              type="button"
              onClick={() => setShowNew((p) => !p)}
              className="absolute right-3 top-8 text-text-secondary hover:text-text-primary p-1 focus:outline-none"
              aria-label={showNew ? "Hide password" : "Show password"}
            >
              {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <Input
            label="Confirm New Password"
            type="password"
            placeholder="Repeat new password"
            icon={KeyRound}
            autoComplete="new-password"
            required
            error={errors.confirmNewPassword?.message}
            {...register("confirmNewPassword", {
              required: "Please confirm your new password",
              validate: (val) =>
                val === getValues("newPassword") || "Passwords do not match",
            })}
          />

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate(-1)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSubmitting}
            >
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
