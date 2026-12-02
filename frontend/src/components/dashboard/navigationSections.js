import {
  LayoutDashboard,
  Package,
  Layers,
  Users,
  CalendarCheck,
  Calendar,
  Boxes,
  Wrench,
  Receipt,
  CreditCard,
  TrendingDown,
  Truck,
  BarChart3,
  Bot,
  HelpCircle,
  Settings,
} from "lucide-react";

export const navigationSections = [
  {
    title: "Overview",
    items: [
      { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "Rental Management",
    items: [
      { to: "/admin/products", label: "Products", icon: Package },
      { to: "/admin/categories", label: "Categories", icon: Layers },
      { to: "/admin/customers", label: "Customers", icon: Users },
      { to: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
      { to: "/admin/calendar", label: "Calendar", icon: Calendar },
      { to: "/admin/inventory", label: "Inventory", icon: Boxes },
      { to: "/admin/maintenance", label: "Maintenance", icon: Wrench },
    ],
  },
  {
    title: "Finance",
    items: [
      { to: "/admin/invoices", label: "Invoices", icon: Receipt },
      { to: "/admin/payments", label: "Payments", icon: CreditCard },
      { to: "/admin/expenses", label: "Expenses", icon: TrendingDown },
      { to: "/admin/transportation", label: "Transportation", icon: Truck },
    ],
  },
  {
    title: "Business Intelligence",
    items: [
      { to: "/admin/reports", label: "Reports", icon: BarChart3 },
      { to: "/admin/ai-insights", label: "AI Insights", icon: Bot },
    ],
  },
  {
    title: "Administration",
    items: [
      { to: "/admin/faqs", label: "FAQ Management", icon: HelpCircle },
      { to: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
];

export default navigationSections;
