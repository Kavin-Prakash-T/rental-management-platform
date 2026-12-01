import Skeleton from "../common/Skeleton.jsx";

export const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBgClass = "bg-icon-bg text-primary",
  subtitleClass = "text-text-secondary",
  badge,
  isLoading = false,
  className = "",
}) => {
  if (isLoading) {
    return (
      <div className={`bg-card p-5 rounded-xl border border-border shadow-2xs ${className}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3 flex-1">
            <Skeleton height="h-3.5" width="w-24" />
            <Skeleton height="h-7" width="w-32" />
            <Skeleton height="h-3" width="w-36" />
          </div>
          <Skeleton height="h-11" width="w-11" rounded="rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-card p-5 rounded-xl border border-border shadow-2xs flex flex-col justify-between ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider truncate">
              {title}
            </p>
            {badge}
          </div>
          <p className="text-2xl font-bold text-text-primary mt-2 tracking-tight truncate">
            {value}
          </p>
        </div>

        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBgClass}`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {subtitle && (
        <p className={`text-xs font-medium mt-3 truncate ${subtitleClass}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default StatCard;
