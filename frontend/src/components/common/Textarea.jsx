export const Textarea = ({
  label,
  id,
  name,
  rows = 3,
  placeholder,
  value,
  defaultValue,
  onChange,
  error,
  helperText,
  disabled = false,
  required = false,
  className = "",
  containerClassName = "",
  ...props
}) => {
  const textareaId = id || name;

  return (
    <div className={`w-full flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={textareaId}
          className="text-xs font-semibold text-text-primary select-none"
        >
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}

      <textarea
        id={textareaId}
        name={name}
        rows={rows}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        className={`w-full rounded-lg border bg-card text-sm text-text-primary placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors px-3 py-2 ${
          error
            ? "border-danger focus:border-danger focus:ring-red-200"
            : "border-border focus:border-primary focus:ring-emerald-200"
        } ${className}`}
        {...props}
      />

      {error ? (
        <p className="text-xs text-danger font-medium">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-text-secondary">{helperText}</p>
      ) : null}
    </div>
  );
};

export default Textarea;
