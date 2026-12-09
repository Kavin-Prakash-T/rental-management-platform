import { useNavigate } from "react-router-dom";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import Button from "../../components/common/Button.jsx";
import PageHeader from "../../components/common/PageHeader.jsx";

export const ChangePassword = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl mx-auto p-6 sm:p-8 space-y-6">
      <PageHeader
        title="Admin Credentials"
        subtitle="Single-admin environment configuration"
        breadcrumbs={<span>Admin &gt; Settings &gt; Security</span>}
      />

      <div className="bg-card rounded-xl border border-border p-6 shadow-xs space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-icon-bg text-primary flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="space-y-2 text-sm text-text-secondary">
            <p className="font-semibold text-text-primary">
              Managed via Server Environment (.env)
            </p>
            <p className="leading-relaxed">
              RentSphere uses a single administrator account configured on the
              backend server via{" "}
              <code className="px-1.5 py-0.5 rounded bg-slate-100 text-text-primary text-xs">
                ADMIN_USER
              </code>
              ,{" "}
              <code className="px-1.5 py-0.5 rounded bg-slate-100 text-text-primary text-xs">
                ADMIN_EMAIL
              </code>
              , and{" "}
              <code className="px-1.5 py-0.5 rounded bg-slate-100 text-text-primary text-xs">
                ADMIN_PASSWORD
              </code>
              .
            </p>
            <p className="leading-relaxed">
              To change the administrator username, email, or password, update
              the backend <code className="px-1.5 py-0.5 rounded bg-slate-100 text-text-primary text-xs">.env</code> file and restart the server.
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-border flex justify-end">
          <Button
            type="button"
            variant="outline"
            icon={ArrowLeft}
            onClick={() => navigate("/admin/settings")}
          >
            Back to Settings
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
