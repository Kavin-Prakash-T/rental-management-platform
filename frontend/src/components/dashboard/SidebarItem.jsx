import { NavLink } from "react-router-dom";

export const SidebarItem = ({
  to,
  icon: Icon,
  label,
  badge,
  onClick,
}) => {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors select-none ${
          isActive
            ? "bg-primary text-white shadow-xs"
            : "text-slate-300 hover:text-white hover:bg-sidebar-hover"
        }`
      }
    >
      <div className="flex items-center gap-3 truncate">
        {Icon && <Icon className="w-4 h-4 shrink-0" />}
        <span className="truncate">{label}</span>
      </div>

      {badge && (
        <span className="ml-2 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-white/20 text-white shrink-0">
          {badge}
        </span>
      )}
    </NavLink>
  );
};

export default SidebarItem;
