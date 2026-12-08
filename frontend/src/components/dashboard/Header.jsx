import { useNavigate } from "react-router-dom";
import { Menu, Bell } from "lucide-react";
import useAuth from "../../hooks/useAuth.js";
import Breadcrumb from "../common/Breadcrumb.jsx";

export const Header = ({ onMenuClick, breadcrumbs = [] }) => {
  const { admin } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="h-16 bg-card border-b border-border px-4 sm:px-6 flex items-center justify-between shrink-0 sticky top-0 z-20 shadow-2xs">
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-slate-100 transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:block">
          <Breadcrumb items={breadcrumbs} />
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span>Single-Tenant Live Shop</span>
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin/settings?tab=notifications")}
          title="Email notification logs & reminders"
          className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-slate-100 transition-colors relative cursor-pointer"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary" />
        </button>

        <div className="h-6 w-px bg-border hidden sm:block" />

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-icon-bg text-primary font-bold text-xs flex items-center justify-center">
            {admin?.name?.charAt(0) || "A"}
          </div>
          <span className="text-xs font-semibold text-text-primary hidden lg:inline">
            {admin?.name || "Admin"}
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;
