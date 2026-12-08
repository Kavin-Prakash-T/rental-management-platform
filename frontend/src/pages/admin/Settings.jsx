import { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Building2,
  CreditCard,
  FileText,
  Bell,
  KeyRound,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import Skeleton from "../../components/common/Skeleton.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import BusinessInformationForm from "../../components/settings/BusinessInformationForm.jsx";
import PaymentSettingsForm from "../../components/settings/PaymentSettingsForm.jsx";
import RentalPolicyForm from "../../components/settings/RentalPolicyForm.jsx";
import NotificationSettingsForm from "../../components/settings/NotificationSettingsForm.jsx";
import NotificationHistory from "../../components/notifications/NotificationHistory.jsx";
import settingsService from "../../services/settingsService.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

const TABS = [
  {
    id: "business",
    label: "Business Info",
    description: "Name, contact & address",
    icon: Building2,
  },
  {
    id: "payments",
    label: "Payments, Tax & Fees",
    description: "UPI, GST, deposits & transport",
    icon: CreditCard,
  },
  {
    id: "policies",
    label: "Rental Policies",
    description: "Terms, cancellation & damage",
    icon: FileText,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Reminders & email logs",
    icon: Bell,
  },
];

export const Settings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const activeTab = TABS.some((t) => t.id === tabParam) ? tabParam : "business";

  const [pendingTab, setPendingTab] = useState(null);
  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await settingsService.getSettings();
      setSettings(res.data || null);
      setHasUnsavedChanges(false);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load business settings."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    settingsService
      .getSettings()
      .then((res) => {
        if (!isMounted) return;
        setSettings(res.data || null);
        setError(null);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to load business settings."));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const handleSave = async (payload) => {
    const res = await settingsService.updateSettings(payload);
    if (res.success && res.data) {
      setSettings(res.data);
      setHasUnsavedChanges(false);
      toast.success(res.message || "Settings updated successfully.");
    }
  };

  const handleTabClick = (tabId) => {
    if (tabId === activeTab) return;
    if (hasUnsavedChanges) {
      setPendingTab(tabId);
      return;
    }
    setSearchParams(tabId === "business" ? {} : { tab: tabId }, { replace: true });
  };

  const confirmTabSwitch = () => {
    if (pendingTab) {
      setHasUnsavedChanges(false);
      setSearchParams(pendingTab === "business" ? {} : { tab: pendingTab }, { replace: true });
      setPendingTab(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business Settings"
        subtitle="Manage shop profile, invoicing, tax rates, security deposits, policies, and customer reminders"
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={loadSettings}
              disabled={isLoading}
            >
              Reload
            </Button>
            <Link
              to="/admin/change-password"
              className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-slate-50 text-xs font-medium text-text-primary transition-colors"
            >
              <KeyRound className="w-4 h-4 text-text-secondary" />
              Change Password
            </Link>
          </>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="bg-card rounded-xl border border-border p-4 space-y-2 h-fit">
            <Skeleton count={4} height="h-12" />
          </div>
          <div className="lg:col-span-3 bg-card rounded-xl border border-border p-6 space-y-4">
            <Skeleton height="h-8" width="w-1/3" />
            <Skeleton count={5} height="h-10" />
          </div>
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load settings"
          message={error}
          onRetry={loadSettings}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          <nav
            aria-label="Settings sections"
            className="bg-card rounded-xl border border-border shadow-2xs p-2.5 space-y-1"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabClick(tab.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-left transition-colors cursor-pointer ${
                    isActive
                      ? "bg-emerald-50 text-primary border border-emerald-200"
                      : "text-text-secondary hover:text-text-primary hover:bg-slate-50 border border-transparent"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isActive ? "bg-primary text-white" : "bg-slate-100 text-text-secondary"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-semibold truncate ${
                        isActive ? "text-primary" : "text-text-primary"
                      }`}
                    >
                      {tab.label}
                    </p>
                    <p className="text-[11px] text-text-secondary truncate">
                      {tab.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </nav>

          <div className="lg:col-span-3 space-y-6">
            <div className="bg-card rounded-xl border border-border shadow-2xs p-6">
              {activeTab === "business" && (
                <BusinessInformationForm
                  settings={settings}
                  onSave={handleSave}
                  onDirtyChange={setHasUnsavedChanges}
                />
              )}
              {activeTab === "payments" && (
                <PaymentSettingsForm
                  settings={settings}
                  onSave={handleSave}
                  onDirtyChange={setHasUnsavedChanges}
                />
              )}
              {activeTab === "policies" && (
                <RentalPolicyForm
                  settings={settings}
                  onSave={handleSave}
                  onDirtyChange={setHasUnsavedChanges}
                />
              )}
              {activeTab === "notifications" && (
                <NotificationSettingsForm
                  settings={settings}
                  onSave={handleSave}
                  onDirtyChange={setHasUnsavedChanges}
                />
              )}
            </div>

            {activeTab === "notifications" && (
              <NotificationHistory
                mode="global"
                showEntityLinks
                title="Customer Email Notification Logs"
                subtitle="Monitor automated booking, invoice, payment receipt, and reminder emails and retry failures"
              />
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(pendingTab)}
        onClose={() => setPendingTab(null)}
        onConfirm={confirmTabSwitch}
        title="Discard Unsaved Changes?"
        message="You have unsaved edits in this settings section. Switching tabs will discard your current changes."
        confirmText="Discard & Switch"
        cancelText="Stay Here"
        variant="danger"
      />
    </div>
  );
};

export default Settings;
