import { useState, useEffect, useCallback, useMemo } from "react";
import { Plus, RefreshCw, Bot } from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import FAQFilters from "../../components/faq/FAQFilters.jsx";
import FAQTable from "../../components/faq/FAQTable.jsx";
import FAQForm from "../../components/faq/FAQForm.jsx";
import faqService, {
  FAQ_SUGGESTED_CATEGORIES,
} from "../../services/faqService.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

export const FAQManagement = () => {
  const [faqs, setFaqs] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortValue, setSortValue] = useState("displayOrder:asc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);

  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [isDeactivating, setIsDeactivating] = useState(false);

  const fetchFaqs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const [sortBy, sortOrder] = sortValue.split(":");

    try {
      const res = await faqService.getFaqs({
        search,
        isActive: statusFilter,
        category: categoryFilter,
        page,
        limit,
        sortBy,
        sortOrder,
      });

      setFaqs(res.data?.faqs || []);
      setPagination(
        res.data?.pagination || {
          page,
          limit,
          total: 0,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load FAQs."));
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter, categoryFilter, sortValue, page, limit]);

  useEffect(() => {
    let isMounted = true;
    const [sortBy, sortOrder] = sortValue.split(":");

    faqService
      .getFaqs({
        search,
        isActive: statusFilter,
        category: categoryFilter,
        page,
        limit,
        sortBy,
        sortOrder,
      })
      .then((res) => {
        if (!isMounted) return;
        setError(null);
        setFaqs(res.data?.faqs || []);
        setPagination(
          res.data?.pagination || {
            page,
            limit,
            total: 0,
            totalPages: 1,
          }
        );
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to load FAQs."));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [search, statusFilter, categoryFilter, sortValue, page, limit]);

  const availableCategories = useMemo(() => {
    const set = new Set(FAQ_SUGGESTED_CATEGORIES);
    for (const f of faqs) {
      if (f.category) set.add(f.category);
    }
    return Array.from(set).sort();
  }, [faqs]);

  const handleDeactivateConfirm = async () => {
    if (!deactivateTarget) return;
    setIsDeactivating(true);
    try {
      const res = await faqService.deactivateFaq(deactivateTarget._id);
      toast.success(
        res.message ||
          "FAQ deactivated and excluded from public website & AI chatbot."
      );
      setDeactivateTarget(null);
      await fetchFaqs();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to deactivate FAQ."));
    } finally {
      setIsDeactivating(false);
    }
  };

  const handleReactivate = async (faq) => {
    try {
      const res = await faqService.updateFaq(faq._id, { isActive: true });
      toast.success(res.message || "FAQ reactivated.");
      await fetchFaqs();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to reactivate FAQ."));
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setCategoryFilter("");
    setSortValue("displayOrder:asc");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="FAQ & Knowledge Base"
        subtitle="Manage public customer FAQs and knowledge entries used by the website and AI assistant"
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={async () => {
                await fetchFaqs();
                toast.success("FAQs refreshed");
              }}
            >
              Refresh
            </Button>

            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => {
                setEditingFaq(null);
                setFormOpen(true);
              }}
            >
              Add FAQ
            </Button>
          </>
        }
      />

      <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-start gap-3 text-xs text-emerald-950">
        <Bot className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Public Website & AI Chatbot Sync:</strong> Active FAQs are exposed on the public FAQ API and may be used by the public AI chatbot to answer customer inquiries accurately. Deactivating an FAQ immediately excludes it from public responses while preserving it here for future editing.
        </p>
      </div>

      <FAQFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        statusFilter={statusFilter}
        onStatusChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        categoryFilter={categoryFilter}
        onCategoryChange={(val) => {
          setCategoryFilter(val);
          setPage(1);
        }}
        categories={availableCategories}
        sortValue={sortValue}
        onSortChange={(val) => {
          setSortValue(val);
          setPage(1);
        }}
        onReset={handleResetFilters}
      />

      <FAQTable
        faqs={faqs}
        pagination={pagination}
        isLoading={isLoading}
        error={error}
        onRetry={fetchFaqs}
        onPageChange={(newPage) => setPage(newPage)}
        onLimitChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
        onEdit={(faq) => {
          setEditingFaq(faq);
          setFormOpen(true);
        }}
        onDeactivate={(faq) => setDeactivateTarget(faq)}
        onReactivate={handleReactivate}
        onAddNew={() => {
          setEditingFaq(null);
          setFormOpen(true);
        }}
      />

      <FAQForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingFaq(null);
        }}
        initialFaq={editingFaq}
        onSuccess={async (res, isEditing) => {
          toast.success(
            res.message || (isEditing ? "FAQ updated." : "FAQ created.")
          );
          await fetchFaqs();
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={handleDeactivateConfirm}
        title="Deactivate FAQ"
        message={
          deactivateTarget
            ? `Deactivate "${deactivateTarget.question}"? Inactive FAQs are immediately excluded from the public website and public AI chatbot.`
            : ""
        }
        confirmText="Deactivate FAQ"
        cancelText="Keep Active"
        variant="danger"
        isLoading={isDeactivating}
      />
    </div>
  );
};

export default FAQManagement;
