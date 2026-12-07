import { useState, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { HelpCircle, Save, AlertCircle, Bot } from "lucide-react";
import Modal from "../common/Modal.jsx";
import Input from "../common/Input.jsx";
import Textarea from "../common/Textarea.jsx";
import Button from "../common/Button.jsx";
import faqService, {
  FAQ_SUGGESTED_CATEGORIES,
} from "../../services/faqService.js";
import {
  extractErrorMessage,
  extractValidationErrors,
} from "../../utils/errorHandler.js";

const parseKeywords = (raw) => {
  if (!raw) return [];
  const seen = new Set();
  const result = [];
  for (const part of String(raw).split(",")) {
    const clean = part.trim().toLowerCase();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      result.push(clean);
    }
  }
  return result;
};

const FAQFormInner = ({ initialFaq = null, onClose, onSuccess }) => {
  const isEditing = Boolean(initialFaq?._id);
  const [serverError, setServerError] = useState("");

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      question: initialFaq?.question || "",
      answer: initialFaq?.answer || "",
      category: initialFaq?.category || "General",
      keywordsText: Array.isArray(initialFaq?.keywords)
        ? initialFaq.keywords.join(", ")
        : "",
      displayOrder: initialFaq?.displayOrder ?? 0,
      isActive: initialFaq?.isActive ?? true,
    },
  });

  const watchedQuestion = useWatch({ control, name: "question" }) || "";
  const watchedAnswer = useWatch({ control, name: "answer" }) || "";
  const watchedKeywordsText = useWatch({ control, name: "keywordsText" }) || "";
  const previewKeywords = useMemo(
    () => parseKeywords(watchedKeywordsText),
    [watchedKeywordsText]
  );

  const onSubmit = async (data) => {
    setServerError("");

    const cleanOrder = parseInt(data.displayOrder, 10);
    if (isNaN(cleanOrder) || cleanOrder < 0) {
      setError("displayOrder", {
        type: "manual",
        message: "Display order must be 0 or greater",
      });
      return;
    }

    const payload = {
      question: data.question.trim(),
      answer: data.answer.trim(),
      category: data.category.trim() || "General",
      keywords: parseKeywords(data.keywordsText),
      displayOrder: cleanOrder,
      isActive: Boolean(data.isActive),
    };

    try {
      const res = isEditing
        ? await faqService.updateFaq(initialFaq._id, payload)
        : await faqService.createFaq(payload);

      if (onSuccess) {
        await onSuccess(res, isEditing);
      }
      onClose();
    } catch (err) {
      const msg = extractErrorMessage(err, "Failed to save FAQ record.");
      setServerError(msg);
      const fieldErrors = extractValidationErrors(err);
      for (const fe of fieldErrors) {
        if (fe.field) {
          setError(fe.field, { type: "server", message: fe.message });
        }
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-danger">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      <div>
        <Input
          label={`Question (${watchedQuestion.trim().length}/300)`}
          placeholder="What is your security deposit and refund policy?"
          required
          error={errors.question?.message}
          helperText="5 to 300 characters (must be unique)"
          {...register("question", {
            required: "Question is required",
            validate: (val) => {
              const len = val.trim().length;
              if (len < 5) return "Question must be at least 5 characters";
              if (len > 300) return "Question cannot exceed 300 characters";
              return true;
            },
          })}
        />
      </div>

      <div>
        <Textarea
          label={`Answer (${watchedAnswer.trim().length}/2000)`}
          rows={4}
          placeholder="We collect a refundable security deposit at booking confirmation, refunded in full after physical equipment return inspection..."
          required
          error={errors.answer?.message}
          helperText="10 to 2000 characters"
          {...register("answer", {
            required: "Answer is required",
            validate: (val) => {
              const len = val.trim().length;
              if (len < 10) return "Answer must be at least 10 characters";
              if (len > 2000) return "Answer cannot exceed 2000 characters";
              return true;
            },
          })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Input
            label="Category"
            list="faq-category-suggestions"
            placeholder="General"
            required
            error={errors.category?.message}
            helperText="2 to 50 characters"
            {...register("category", {
              required: "Category is required",
              validate: (val) => {
                const len = val.trim().length;
                if (len < 2) return "Category must be at least 2 characters";
                if (len > 50) return "Category cannot exceed 50 characters";
                return true;
              },
            })}
          />
          <datalist id="faq-category-suggestions">
            {FAQ_SUGGESTED_CATEGORIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <Input
          label="Display Order"
          type="number"
          min="0"
          step="1"
          error={errors.displayOrder?.message}
          helperText="Lower numbers appear first on the website"
          {...register("displayOrder", {
            valueAsNumber: true,
            min: { value: 0, message: "Display order cannot be negative" },
          })}
        />
      </div>

      <div className="space-y-2">
        <Input
          label="Search & Chatbot Keywords (comma-separated)"
          placeholder="deposit, refund, security, caution money"
          error={errors.keywordsText?.message}
          helperText="Improves matching in FAQ search and public AI chatbot queries"
          {...register("keywordsText")}
        />
        {previewKeywords.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {previewKeywords.map((kw) => (
              <span
                key={kw}
                className="px-2 py-0.5 rounded-full bg-slate-100 border border-border text-[11px] font-medium text-text-secondary"
              >
                #{kw}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-text-primary cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 accent-primary rounded cursor-pointer"
            {...register("isActive")}
          />
          Active & Published
        </label>
        <p className="text-[11px] text-emerald-900 flex items-start gap-1.5 leading-relaxed">
          <Bot className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
          <span>
            Active FAQs are visible on the public website and may be used by the public AI chatbot to answer customer questions. Unchecking hides this FAQ from public APIs and AI responses.
          </span>
        </p>
      </div>

      <div className="flex items-center justify-end gap-3 pt-3 border-t border-border">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onClose}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          icon={isEditing ? Save : HelpCircle}
          isLoading={isSubmitting}
        >
          {isEditing ? "Save FAQ Changes" : "Create FAQ"}
        </Button>
      </div>
    </form>
  );
};

export const FAQForm = ({
  isOpen,
  onClose,
  initialFaq = null,
  onSuccess,
}) => {
  const isEditing = Boolean(initialFaq?._id);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit FAQ" : "Add New FAQ"}
      description={
        isEditing
          ? "Update FAQ question, answer, category, keywords, display order, or visibility."
          : "Create a customer FAQ entry for the public website and AI assistant knowledge base."
      }
      maxWidth="max-w-2xl"
    >
      {isOpen && (
        <FAQFormInner
          key={initialFaq?._id || "new-faq"}
          initialFaq={initialFaq}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </Modal>
  );
};

export default FAQForm;
