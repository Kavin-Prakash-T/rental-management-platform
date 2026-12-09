import navigationSections from "./navigationSections.js";
import SidebarItem from "./SidebarItem.jsx";
import AdminProfile from "./AdminProfile.jsx";
import BrandLogoIcon from "../common/BrandLogoIcon.jsx";

export const Sidebar = ({ onItemClick, className = "" }) => {
  return (
    <aside
      className={`w-64 bg-sidebar text-slate-200 flex flex-col shrink-0 h-full border-r border-slate-800 ${className}`}
    >
      <div className="h-16 flex items-center px-6 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center shrink-0 shadow-xs">
            <BrandLogoIcon className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight leading-none">
              RentSphere
            </h1>
            <span className="text-[10px] text-emerald-400 font-medium tracking-wider uppercase">
              Management CRM
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
        {navigationSections.map((section, sIdx) => (
          <div key={sIdx} className="space-y-1">
            <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 select-none">
              {section.title}
            </p>
            {section.items.map((item, iIdx) => (
              <SidebarItem
                key={iIdx}
                to={item.to}
                label={item.label}
                icon={item.icon}
                badge={item.badge}
                onClick={onItemClick}
              />
            ))}
          </div>
        ))}
      </div>

      <AdminProfile />
    </aside>
  );
};

export default Sidebar;
