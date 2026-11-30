import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { LogOut, KeyRound, ChevronUp } from "lucide-react";
import useAuth from "../../hooks/useAuth.js";

export const AdminProfile = () => {
  const { admin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen]);

  const initials = admin?.name
    ? admin.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "AD";

  return (
    <div className="relative border-t border-slate-800 p-3" ref={menuRef}>
      {menuOpen && (
        <div className="absolute bottom-full left-3 right-3 mb-2 bg-slate-900 border border-slate-700 rounded-xl shadow-xl overflow-hidden py-1 z-30">
          <Link
            to="/admin/change-password"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <KeyRound className="w-4 h-4 text-slate-400" />
            <span>Change Password</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              logout();
            }}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-red-400 hover:bg-slate-800 transition-colors text-left"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-sidebar-hover text-left transition-colors group cursor-pointer"
      >
        <div className="flex items-center gap-3 truncate">
          <div className="w-9 h-9 rounded-full bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">
            {initials}
          </div>
          <div className="truncate">
            <p className="text-xs font-semibold text-white truncate">
              {admin?.name || "Administrator"}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {admin?.email || "admin@rentsphere.com"}
            </p>
          </div>
        </div>

        <ChevronUp
          className={`w-4 h-4 text-slate-400 transition-transform ${
            menuOpen ? "rotate-180" : ""
          }`}
        />
      </button>
    </div>
  );
};

export default AdminProfile;
