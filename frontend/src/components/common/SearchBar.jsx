import { Search, X } from "lucide-react";

export const SearchBar = ({
  value = "",
  onChange,
  onClear,
  placeholder = "Search...",
  className = "",
  containerClassName = "",
  disabled = false,
}) => {
  return (
    <div className={`relative flex items-center ${containerClassName}`}>
      <Search className="w-4 h-4 text-text-secondary absolute left-3 pointer-events-none" />

      <input
        type="text"
        value={value}
        onChange={(e) => onChange && onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full pl-9 pr-9 py-2 rounded-lg border border-border bg-card text-sm text-text-primary placeholder:text-slate-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-emerald-200 transition-colors ${className}`}
      />

      {value && (
        <button
          type="button"
          onClick={() => {
            if (onClear) onClear();
            else if (onChange) onChange("");
          }}
          className="absolute right-2.5 text-text-secondary hover:text-text-primary p-1 rounded-md transition-colors"
          aria-label="Clear search"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
