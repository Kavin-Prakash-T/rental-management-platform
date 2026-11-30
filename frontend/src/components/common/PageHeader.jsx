export const PageHeader = ({
  title,
  subtitle,
  actions,
  badge,
  breadcrumbs,
  className = "",
}) => {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 mb-6 border-b border-border ${className}`}
    >
      <div>
        {breadcrumbs && (
          <div className="flex items-center gap-1.5 text-xs text-text-secondary mb-1">
            {breadcrumbs}
          </div>
        )}

        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">
            {title}
          </h1>
          {badge}
        </div>

        {subtitle && (
          <p className="text-sm text-text-secondary mt-1">
            {subtitle}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2.5 flex-wrap">
          {actions}
        </div>
      )}
    </div>
  );
};

export default PageHeader;
