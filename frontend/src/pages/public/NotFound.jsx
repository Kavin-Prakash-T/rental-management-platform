import { Link } from "react-router-dom";
import { AlertCircle, Home } from "lucide-react";

export const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4 py-12">
      <div className="max-w-md w-full bg-card rounded-xl border border-border p-8 text-center shadow-sm">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-icon-bg flex items-center justify-center text-primary">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold text-text-primary tracking-tight mb-2">
          404
        </h1>
        <h2 className="text-lg font-semibold text-text-primary mb-2">
          Page Not Found
        </h2>
        <p className="text-sm text-text-secondary mb-6 leading-relaxed">
          The page you are looking for does not exist, has been moved, or is temporarily unavailable.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-medium transition-colors"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
