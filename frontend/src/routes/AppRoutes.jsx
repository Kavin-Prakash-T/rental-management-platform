import { Routes, Route } from "react-router-dom";
import NotFound from "../pages/public/NotFound.jsx";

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
      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-icon-bg text-primary">
        Frontend Initialized
      </span>
      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
        Tailwind CSS v4
      </span>
    </div>
  </div>
);

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LandingPlaceholder />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
