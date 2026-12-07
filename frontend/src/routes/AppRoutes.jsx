import { Routes, Route, Navigate } from "react-router-dom";
import NotFound from "../pages/public/NotFound.jsx";
import Login from "../pages/admin/Login.jsx";
import ChangePassword from "../pages/admin/ChangePassword.jsx";
import Dashboard from "../pages/admin/Dashboard.jsx";
import Products from "../pages/admin/Products.jsx";
import ProductDetails from "../pages/admin/ProductDetails.jsx";
import Categories from "../pages/admin/Categories.jsx";
import Customers from "../pages/admin/Customers.jsx";
import CustomerDetails from "../pages/admin/CustomerDetails.jsx";
import Bookings from "../pages/admin/Bookings.jsx";
import CreateBooking from "../pages/admin/CreateBooking.jsx";
import EditBooking from "../pages/admin/EditBooking.jsx";
import BookingDetails from "../pages/admin/BookingDetails.jsx";
import Calendar from "../pages/admin/Calendar.jsx";
import Inventory from "../pages/admin/Inventory.jsx";
import Maintenance from "../pages/admin/Maintenance.jsx";
import Transport from "../pages/admin/Transport.jsx";
import Invoices from "../pages/admin/Invoices.jsx";
import InvoiceDetails from "../pages/admin/InvoiceDetails.jsx";
import Payments from "../pages/admin/Payments.jsx";
import Expenses from "../pages/admin/Expenses.jsx";
import Reports from "../pages/admin/Reports.jsx";
import FAQManagement from "../pages/admin/FAQManagement.jsx";
import BusinessInsights from "../pages/admin/BusinessInsights.jsx";
import Settings from "../pages/admin/Settings.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import AdminLayout from "../layouts/AdminLayout.jsx";

const LandingPlaceholder = () => (
  <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-surface text-center">
    <div className="w-16 h-16 rounded-2xl bg-icon-bg flex items-center justify-center text-primary font-bold text-2xl mb-4 shadow-sm">
      RS
    </div>
    <h1 className="text-3xl font-bold text-text-primary tracking-tight">
      RentSphere
    </h1>
    <p className="text-sm text-text-secondary mt-2 max-w-md">
      Event Equipment Rental and Business Management System.
    </p>
    <div className="mt-6 flex items-center gap-3">
      <a
        href="/admin/login"
        className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-medium transition-colors"
      >
        Admin Portal
      </a>
    </div>
  </div>
);

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPlaceholder />} />
      <Route path="/admin/login" element={<Login />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:id" element={<ProductDetails />} />
        <Route path="categories" element={<Categories />} />
        <Route path="customers" element={<Customers />} />
        <Route path="customers/:id" element={<CustomerDetails />} />
        <Route path="bookings" element={<Bookings />} />
        <Route path="bookings/new" element={<CreateBooking />} />
        <Route path="bookings/:id" element={<BookingDetails />} />
        <Route path="bookings/:id/edit" element={<EditBooking />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="maintenance" element={<Maintenance />} />
        <Route path="transport" element={<Transport />} />
        <Route path="transportation" element={<Navigate to="/admin/transport" replace />} />
        <Route path="invoices" element={<Invoices />} />
        <Route path="invoices/:id" element={<InvoiceDetails />} />
        <Route path="payments" element={<Payments />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="reports" element={<Reports />} />
        <Route path="faqs" element={<FAQManagement />} />
        <Route path="insights" element={<BusinessInsights />} />
        <Route path="ai-insights" element={<Navigate to="/admin/insights" replace />} />
        <Route path="settings" element={<Settings />} />
        <Route path="change-password" element={<ChangePassword />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
