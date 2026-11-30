import { Routes, Route, Navigate } from "react-router-dom";
import NotFound from "../pages/public/NotFound.jsx";
import Login from "../pages/admin/Login.jsx";
import ChangePassword from "../pages/admin/ChangePassword.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import AdminLayout from "../layouts/AdminLayout.jsx";
import Button from "../components/common/Button.jsx";
import PageHeader from "../components/common/PageHeader.jsx";
import { Plus, Download } from "lucide-react";
import toast from "react-hot-toast";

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

const DashboardPlaceholder = () => (
  <div className="space-y-6">
    <PageHeader
      title="Dashboard"
      subtitle="Overview of your event rental operations and financial metrics"
      actions={
        <>
          <Button
            variant="outline"
            size="sm"
            icon={Download}
            onClick={() => toast.success("Export report clicked")}
          >
            Export Report
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => toast.success("Create booking action")}
          >
            New Booking
          </Button>
        </>
      }
    />

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div className="bg-card p-5 rounded-xl border border-border shadow-2xs">
        <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
          Total Products
        </p>
        <p className="text-2xl font-bold text-text-primary mt-2">148</p>
        <p className="text-xs text-emerald-600 font-medium mt-1">
          +12% from last month
        </p>
      </div>

      <div className="bg-card p-5 rounded-xl border border-border shadow-2xs">
        <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
          Active Rentals
        </p>
        <p className="text-2xl font-bold text-text-primary mt-2">24</p>
        <p className="text-xs text-emerald-600 font-medium mt-1">
          8 upcoming returns
        </p>
      </div>

      <div className="bg-card p-5 rounded-xl border border-border shadow-2xs">
        <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
          Verified Collections
        </p>
        <p className="text-2xl font-bold text-text-primary mt-2">₹1,45,000</p>
        <p className="text-xs text-emerald-600 font-medium mt-1">
          +15% from last month
        </p>
      </div>

      <div className="bg-card p-5 rounded-xl border border-border shadow-2xs">
        <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
          Available Inventory
        </p>
        <p className="text-2xl font-bold text-text-primary mt-2">92%</p>
        <p className="text-xs text-text-secondary font-medium mt-1">
          Healthy warehouse status
        </p>
      </div>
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
        <Route path="dashboard" element={<DashboardPlaceholder />} />
        <Route path="change-password" element={<ChangePassword />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
