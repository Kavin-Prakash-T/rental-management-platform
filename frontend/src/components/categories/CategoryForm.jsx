import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import Input from "../common/Input.jsx";
import Textarea from "../common/Textarea.jsx";
import Button from "../common/Button.jsx";
import { extractErrorMessage, extractValidationErrors } from "../../utils/errorHandler.js";

const buildDefaultValues = (category) => ({
  name: category?.name || "",
  description: category?.description || "",
  isActive: category ? Boolean(category.isActive) : true,
});

export const CategoryForm = ({
  initialCategory = null,
  onSubmitCategory,
  onCancel,
}) => {
  const isEditing = Boolean(initialCategory?._id);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: buildDefaultValues(initialCategory),
  });

  useEffect(() => {
    reset(buildDefaultValues(initialCategory));
  }, [initialCategory, reset]);

  const onSubmit = async (data) => {
    setServerError("");

    const payload = {
      name: data.name.trim(),
      description: data.description.trim(),
      isActive: Boolean(data.isActive),
    };

    try {
      await onSubmitCategory(payload);
    } catch (err) {
      const msg = extractErrorMessage(err, "Failed to save category.");
      setServerError(msg);

      if (err.response?.status === 409 || msg.toLowerCase().includes("already exists")) {
        setError("name", { type: "server", message: msg });
      }

      const fieldErrors = extractValidationErrors(err);
      for (const fe of fieldErrors) {
        if (fe.field && ["name", "description", "isActive"].includes(fe.field)) {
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

      <Input
        label="Category Name"
        placeholder="e.g. Sound Systems, Stage Lighting"
        required
        error={errors.name?.message}
        helperText="Must be unique and at least 2 characters long"
        {...register("name", {
          required: "Category name is required",
          validate: (val) => {
            const len = val.trim().length;
            if (len < 2) return "Name must be at least 2 characters long";
            if (len > 100) return "Name cannot exceed 100 characters";
            return true;
          },
        })}
      />

      <Textarea
        label="Description"
        rows={3}
        placeholder="Describe the type of rental equipment in this category..."
        error={errors.description?.message}
        helperText="Optional summary (max 500 characters)"
        {...register("description", {
          validate: (val) =>
            val.trim().length <= 500 || "Description cannot exceed 500 characters",
        })}
      />

      <div className="p-3.5 rounded-lg border border-border bg-surface/60 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-text-primary">
            Active Category
          </p>
          <p className="text-[11px] text-text-secondary mt-0.5">
            {isEditing
              ? "Inactive categories are hidden from public catalog and new product assignments"
              : "Make category immediately available for products"}
          </p>
        </div>

        <input
          type="checkbox"
          aria-label="Active Category"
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
          {isEditing ? "Save Changes" : "Create Category"}
        </Button>
      </div>
    </form>
  );
};

export default CategoryForm;
