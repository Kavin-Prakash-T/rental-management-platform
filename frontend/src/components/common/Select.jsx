export const Select = ({
  label,
  id,
  name,
  options = [],
  value,
  defaultValue,
  onChange,
  error,
  helperText,
  disabled = false,
  required = false,
  placeholder = "Select an option",
  className = "",
  containerClassName = "",
  ...props
}) => {
  const selectId = id || name;

  return (
    <div className={`w-full flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={selectId}
          className="text-xs font-semibold text-text-primary select-none"
        >
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}

      <select
        id={selectId}
        name={name}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        disabled={disabled}
        required={required}
        className={`w-full rounded-lg border bg-card text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors px-3 py-2 ${
          error
            ? "border-danger focus:border-danger focus:ring-red-200"
            : "border-border focus:border-primary focus:ring-emerald-200"
        } ${className}`}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => {
          const val = typeof opt === "object" ? opt.value : opt;
          const labelText = typeof opt === "object" ? opt.label : opt;
          return (
            <option key={val} value={val}>
              {labelText}
            </option>
          );
        })}
      </select>

      {error ? (
        <p className="text-xs text-danger font-medium">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-text-secondary">{helperText}</p>
      ) : null}
    </div>
  );
};

export default Select;
