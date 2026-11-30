import { Loader2 } from "lucide-react";

export const Loader = ({
  size = "md",
  message = "Loading...",
  className = "",
  fullPage = false,
}) => {
  const sizes = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
    xl: "w-10 h-10",
  };

  const spinner = (
    <div className={`flex flex-col items-center justify-center gap-3 p-4 ${className}`}>
      <Loader2
        className={`${sizes[size] || sizes.md} animate-spin text-primary`}
      />
      {message && (
        <p className="text-xs font-medium text-text-secondary select-none">
          {message}
        </p>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default Loader;
