import Skeleton from "../common/Skeleton.jsx";

export const StockStatusCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBgClass = "bg-icon-bg text-primary",
  valueClass = "text-text-primary",
  subtitleClass = "text-text-secondary",
  badge = null,
  isLoading = false,
  onClick,
  active = false,
  className = "",
}) => {
  if (isLoading) {
    return (
      <div className={`bg-card p-5 rounded-xl border border-border shadow-2xs ${className}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-3 flex-1">
            <Skeleton height="h-3.5" width="w-24" />
            <Skeleton height="h-7" width="w-20" />
            <Skeleton height="h-3" width="w-28" />
          </div>
          <Skeleton height="h-10" width="w-10" rounded="rounded-xl" />
        </div>
      </div>
    );
  }

  const Wrapper = onClick ? "button" : "div";

  return (
    <Wrapper
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`bg-card p-5 rounded-xl border text-left transition-colors shadow-2xs flex flex-col justify-between w-full ${
        active
          ? "border-primary ring-2 ring-primary/15"
          : "border-border"
      } ${onClick ? "hover:border-slate-300 cursor-pointer" : ""} ${className}`}
    >
      <div className="flex items-start justify-between gap-3 w-full">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider truncate">
              {title}
            </p>
            {badge}
          </div>
          <p className={`text-2xl font-bold mt-2 tracking-tight truncate ${valueClass}`}>
            {value}
          </p>
        </div>

        {Icon && (
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBgClass}`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {subtitle && (
        <p className={`text-xs font-medium mt-3 truncate w-full ${subtitleClass}`}>
          {subtitle}
        </p>
      )}
    </Wrapper>
  );
};

export default StockStatusCard;
