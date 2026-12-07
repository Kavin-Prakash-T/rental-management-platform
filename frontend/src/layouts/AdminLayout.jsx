import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar.jsx";
import MobileSidebar from "../components/dashboard/MobileSidebar.jsx";
import Header from "../components/dashboard/Header.jsx";

const routeTitleMap = {
  "/admin/dashboard": "Dashboard",
  "/admin/products": "Products",
  "/admin/categories": "Categories",
  "/admin/customers": "Customers",
  "/admin/bookings": "Bookings",
  "/admin/calendar": "Calendar",
  "/admin/inventory": "Inventory",
  "/admin/maintenance": "Maintenance",
  "/admin/invoices": "Invoices",
  "/admin/payments": "Payments",
  "/admin/expenses": "Expenses",
  "/admin/transport": "Transportation",
  "/admin/transportation": "Transportation",
  "/admin/reports": "Reports",
  "/admin/insights": "AI Business Insights",
  "/admin/ai-insights": "AI Business Insights",
  "/admin/faqs": "FAQ Management",
  "/admin/settings": "Settings",
  "/admin/change-password": "Change Password",
};

export const AdminLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const currentTitle = routeTitleMap[location.pathname];
  const breadcrumbs = currentTitle
    ? [{ label: currentTitle }]
    : location.pathname.startsWith("/admin/products/")
    ? [{ label: "Products", to: "/admin/products" }, { label: "Equipment Details" }]
    : location.pathname.startsWith("/admin/customers/")
    ? [{ label: "Customers", to: "/admin/customers" }, { label: "Customer Details" }]
    : location.pathname === "/admin/bookings/new"
    ? [{ label: "Bookings", to: "/admin/bookings" }, { label: "New Booking" }]
    : location.pathname.match(/^\/admin\/bookings\/[^/]+\/edit$/)
    ? [{ label: "Bookings", to: "/admin/bookings" }, { label: "Edit Booking" }]
    : location.pathname.startsWith("/admin/bookings/")
    ? [{ label: "Bookings", to: "/admin/bookings" }, { label: "Booking Details" }]
    : location.pathname.startsWith("/admin/invoices/")
    ? [{ label: "Invoices", to: "/admin/invoices" }, { label: "Invoice Details" }]
    : [{ label: "Admin" }];

  return (
    <div className="flex h-screen bg-surface overflow-hidden">
      <div className="hidden lg:flex lg:shrink-0">
        <Sidebar />
      </div>

      <MobileSidebar
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          onMenuClick={() => setMobileOpen(true)}
          breadcrumbs={breadcrumbs}
        />

        <main className="flex-1 overflow-y-auto p-6 md:p-8 scroll-smooth">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
