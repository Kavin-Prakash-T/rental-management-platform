import { useState, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { AlertTriangle, Wrench, Save } from "lucide-react";
import Modal from "../common/Modal.jsx";
import Input from "../common/Input.jsx";
import Select from "../common/Select.jsx";
import Textarea from "../common/Textarea.jsx";
import Button from "../common/Button.jsx";
import maintenanceService from "../../services/maintenanceService.js";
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
  now.setMinutes(0, 0, 0);
  const start = new Date(now.getTime() + 60 * 60 * 1000);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return {
    startDate: toLocalDatetimeInput(start),
    endDate: toLocalDatetimeInput(end),
  };
};

const buildDefaultValues = (record) => {
  const defaults = getDefaultDates();
  return {
    product: record?.product?._id || record?.product || "",
    quantity: record?.quantity || 1,
    maintenanceType: record?.maintenanceType || "scheduled",
    status: record?.status || "scheduled",
    startDate: record?.startDate
      ? toLocalDatetimeInput(record.startDate)
      : defaults.startDate,
    endDate: record?.endDate
      ? toLocalDatetimeInput(record.endDate)
      : defaults.endDate,
    issueDescription: record?.issueDescription || record?.reason || "",
    costRupees: record?.cost ? paiseToRupees(record.cost) : 0,
    performedBy: record?.performedBy || "",
    notes: record?.notes || "",
    forceConflictResolution: false,
  };
};

const MaintenanceFormInner = ({
  initialRecord = null,
  products = [],
  onClose,
  onSuccess,
}) => {
  const isEditing = Boolean(initialRecord?._id);
  const isAlreadyInProgress = initialRecord?.status === "in_progress";

  const [serverError, setServerError] = useState("");
  const [conflictWarning, setConflictWarning] = useState("");

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: buildDefaultValues(initialRecord),
  });

  const watchedProductId = useWatch({ control, name: "product" });
  const watchedStatus = useWatch({ control, name: "status" });

  const selectedProduct = useMemo(
    () => products.find((p) => p._id === watchedProductId) || initialRecord?.product || null,
    [products, watchedProductId, initialRecord]
  );

  const productOptions = useMemo(
    () =>
      products.map((p) => ({
        value: p._id,
        label: `${p.name} (${p.sku}) — Avail: ${p.availableQuantity}/${p.totalQuantity}`,
      })),
    [products]
  );

  const onSubmit = async (data) => {
    setServerError("");
    setConflictWarning("");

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

    const qty = parseInt(data.quantity, 10);
    if (!Number.isInteger(qty) || qty < 1) {
      setError("quantity", {
        type: "manual",
        message: "Quantity must be at least 1",
      });
      return;
    }

    const costPaise = Math.max(0, rupeesToPaise(data.costRupees || 0));
    const description = data.issueDescription?.trim() || "";

    try {
      let res;
      if (isEditing) {
        const updatePayload = {
          ...(isAlreadyInProgress ? {} : { quantity: qty }),
          maintenanceType: data.maintenanceType,
          issueDescription: description,
          reason: description,
          startDate: sDate.toISOString(),
          endDate: eDate.toISOString(),
          cost: costPaise,
          performedBy: data.performedBy?.trim() || "",
          notes: data.notes?.trim() || "",
        };
        res = await maintenanceService.updateMaintenance(initialRecord._id, updatePayload);
      } else {
        const createPayload = {
          product: data.product,
          quantity: qty,
          maintenanceType: data.maintenanceType,
          status: data.status,
          issueDescription: description,
          reason: description,
          startDate: sDate.toISOString(),
          endDate: eDate.toISOString(),
          cost: costPaise,
          performedBy: data.performedBy?.trim() || "",
          notes: data.notes?.trim() || "",
          forceConflictResolution: Boolean(data.forceConflictResolution),
        };
        res = await maintenanceService.createMaintenance(createPayload);
      }

      if (onSuccess) {
        await onSuccess(res, isEditing);
      }
      onClose();
    } catch (err) {
      const statusCode = err.response?.status;
      const msg = extractErrorMessage(err, "Failed to save maintenance record.");

      if (statusCode === 409) {
        setConflictWarning(msg);
      } else {
        setServerError(msg);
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
      {conflictWarning && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 space-y-2.5 text-xs text-amber-900">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Schedule Availability Conflict Detected</p>
              <p className="mt-0.5 leading-relaxed">{conflictWarning}</p>
            </div>
          </div>

          {!isEditing && (
            <label className="flex items-center gap-2 pt-1 font-medium cursor-pointer text-amber-950">
              <input
                type="checkbox"
                className="w-4 h-4 accent-amber-600 rounded cursor-pointer"
                {...register("forceConflictResolution")}
              />
              Acknowledge rental schedule conflict and force maintenance scheduling anyway
            </label>
          )}
        </div>
      )}

      {serverError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-danger">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <Select
            label="Equipment Item"
            required
            placeholder="Select equipment..."
            options={productOptions}
            disabled={isEditing}
            error={errors.product?.message}
            helperText={
              selectedProduct
                ? `Warehouse Pool: ${selectedProduct.availableQuantity ?? 0} available of ${
                    selectedProduct.totalQuantity ?? 0
                  } total (${selectedProduct.maintenanceQuantity ?? 0} in maintenance)`
                : "Choose the equipment SKU requiring service"
            }
            {...register("product", {
              required: "Please select an equipment item",
            })}
          />
        </div>

        <Input
          label="Quantity"
          type="number"
          min={1}
          max={selectedProduct?.totalQuantity || undefined}
          step={1}
          required
          disabled={isAlreadyInProgress}
          error={errors.quantity?.message}
          helperText={
            isAlreadyInProgress
              ? "Locked while in progress"
              : selectedProduct
              ? `Max stock: ${selectedProduct.totalQuantity}`
              : "Units under service"
          }
          {...register("quantity", {
            required: "Quantity is required",
            valueAsNumber: true,
            min: { value: 1, message: "Minimum quantity is 1" },
            validate: (val) => {
              if (!Number.isInteger(Number(val))) return "Must be a whole number";
              if (
                selectedProduct?.totalQuantity &&
                Number(val) > selectedProduct.totalQuantity
              ) {
                return `Cannot exceed total stock (${selectedProduct.totalQuantity})`;
              }
              return true;
            },
          })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Maintenance Type"
          placeholder={null}
          options={[
            { value: "scheduled", label: "Scheduled (Preventive Servicing)" },
            { value: "corrective", label: "Corrective (Repair / Fault)" },
          ]}
          {...register("maintenanceType")}
        />

        {!isEditing && (
          <Select
            label="Initial Workflow Status"
            placeholder={null}
            options={[
              { value: "scheduled", label: "Scheduled (Plan for Upcoming Dates)" },
              {
                value: "in_progress",
                label: "In Progress (Hold Stock in Maintenance Now)",
              },
            ]}
            helperText={
              watchedStatus === "in_progress"
                ? "Immediately deducts units from warehouse Available pool"
                : "Reserves window in availability checks without removing current shelf stock"
            }
            {...register("status")}
          />
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Start Date & Time"
          type="datetime-local"
          required
          error={errors.startDate?.message}
          {...register("startDate", { required: "Start date is required" })}
        />

        <Input
          label="Expected End Date & Time"
          type="datetime-local"
          required
          error={errors.endDate?.message}
          {...register("endDate", { required: "Expected end date is required" })}
        />
      </div>

      <Textarea
        label="Issue Description / Maintenance Reason"
        rows={2}
        placeholder="Routine driver calibration, blown fuse replacement, hinge repair..."
        error={errors.issueDescription?.message}
        {...register("issueDescription", {
          required: "Please provide an issue description or reason",
          maxLength: { value: 1000, message: "Cannot exceed 1000 characters" },
        })}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Estimated / Repair Cost (₹)"
          type="number"
          step="0.01"
          min="0"
          error={errors.costRupees?.message}
          helperText="Stored accurately in backend maintenance expense records"
          {...register("costRupees", {
            valueAsNumber: true,
            min: { value: 0, message: "Cost cannot be negative" },
          })}
        />

        <Input
          label="Technician / Service Center"
          placeholder="In-house tech team or vendor name"
          error={errors.performedBy?.message}
          {...register("performedBy", {
            maxLength: { value: 200, message: "Cannot exceed 200 characters" },
          })}
        />
      </div>

      <Textarea
        label="Internal Notes"
        rows={2}
        placeholder="Parts ordered, serial numbers, warranty notes..."
        error={errors.notes?.message}
        {...register("notes", {
          maxLength: { value: 1000, message: "Cannot exceed 1000 characters" },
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
          icon={isEditing ? Save : Wrench}
          isLoading={isSubmitting}
        >
          {isEditing ? "Save Changes" : "Create Maintenance Record"}
        </Button>
      </div>
    </form>
  );
};

export const MaintenanceForm = ({
  isOpen,
  onClose,
  initialRecord = null,
  products = [],
  onSuccess,
}) => {
  const isEditing = Boolean(initialRecord?._id);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Update Maintenance Record" : "Schedule Equipment Maintenance"}
      description={
        isEditing
          ? "Modify scheduled dates, repair cost, technician details, or notes."
          : "Schedule preventive servicing or log equipment repairs with backend availability checks."
      }
      maxWidth="max-w-2xl"
    >
      {isOpen && (
        <MaintenanceFormInner
          key={initialRecord?._id || "new-maintenance"}
          initialRecord={initialRecord}
          products={products}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </Modal>
  );
};

export default MaintenanceForm;
