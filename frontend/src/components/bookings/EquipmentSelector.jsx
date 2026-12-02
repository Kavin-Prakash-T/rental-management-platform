import { useMemo } from "react";
import { Plus } from "lucide-react";
import Button from "../common/Button.jsx";
import BookingItemRow from "./BookingItemRow.jsx";

export const EquipmentSelector = ({
  fields = [],
  products = [],
  rentalType = "daily",
  availabilityMap = {},
  register,
  errors,
  watchItems = [],
  onAddItem,
  onRemoveItem,
  disabled = false,
}) => {
  const productMap = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      map.set(p._id, p);
    }
    return map;
  }, [products]);

  const itemErrors = errors?.items || [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-xs font-semibold text-text-primary uppercase tracking-wider">
            Equipment Items <span className="text-danger">*</span>
          </h4>
          <p className="text-[11px] text-text-secondary">
            Add one or more equipment items and specify quantities
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          icon={Plus}
          disabled={disabled}
          onClick={onAddItem}
        >
          Add Equipment Row
        </Button>
      </div>

      {errors?.items?.root?.message && (
        <p className="text-xs text-danger font-medium">
          {errors.items.root.message}
        </p>
      )}

      <div className="space-y-3">
        {fields.map((field, index) => {
          const currentItem = watchItems?.[index] || {};
          const selectedProduct = productMap.get(currentItem.product);
          const itemAvail = currentItem.product
            ? availabilityMap[currentItem.product]
            : null;

          return (
            <BookingItemRow
              key={field.id}
              index={index}
              products={products}
              selectedProduct={selectedProduct}
              rentalType={rentalType}
              availability={itemAvail}
              register={register}
              productError={itemErrors?.[index]?.product?.message}
              quantityError={itemErrors?.[index]?.quantity?.message}
              canRemove={fields.length > 1}
              onRemove={() => onRemoveItem(index)}
              disabled={disabled}
            />
          );
        })}
      </div>
    </div>
  );
};

export default EquipmentSelector;
