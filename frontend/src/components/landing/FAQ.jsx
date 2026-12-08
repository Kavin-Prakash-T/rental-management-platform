import { useState, useMemo } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import SearchBar from "../common/SearchBar.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";

export const FAQ = ({ faqs = [], isLoading = false }) => {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [openId, setOpenId] = useState(null);

  const categories = useMemo(() => {
    const set = new Set();
    for (const f of faqs) {
      if (f.category) set.add(f.category);
    }
    return Array.from(set);
  }, [faqs]);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs.filter((f) => {
      if (selectedCategory && f.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        f.question?.toLowerCase().includes(q) ||
        f.answer?.toLowerCase().includes(q) ||
        f.category?.toLowerCase().includes(q) ||
        (Array.isArray(f.keywords) &&
          f.keywords.some((k) => String(k).toLowerCase().includes(q)))
      );
    });
  }, [faqs, selectedCategory, search]);

  return (
    <section id="faq" className="py-16 bg-white border-b border-border">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">
            Help & Answers
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-text-secondary">
            Common answers regarding deposits, cancellations, delivery, and equipment handling.
          </p>
        </div>

        {faqs.length > 0 && (
          <div className="space-y-3">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search questions or keywords..."
              containerClassName="max-w-md mx-auto"
            />

            {categories.length > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("")}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    selectedCategory === ""
                      ? "bg-primary text-white border-primary"
                      : "bg-surface text-text-secondary border-border hover:text-text-primary"
                  }`}
                >
                  All Topics
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-primary text-white border-primary"
                        : "bg-surface text-text-secondary border-border hover:text-text-primary"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton count={4} height="h-14" />
          </div>
        ) : filteredFaqs.length === 0 ? (
          <EmptyState
            icon={HelpCircle}
            title="No matching FAQs found"
            description={
              search || selectedCategory
                ? "Try clearing your FAQ search or topic filter."
                : "Have a question about equipment rentals? Reach out to our team directly using the contact details below."
            }
          />
        ) : (
          <div className="space-y-3">
            {filteredFaqs.map((faq) => {
              const isExpanded = openId === faq._id;
              return (
                <div
                  key={faq._id}
                  className="rounded-xl border border-border bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setOpenId(isExpanded ? null : faq._id)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-surface/70 transition-colors cursor-pointer"
                  >
                    <div className="space-y-1">
                      {faq.category && (
                        <span className="inline-block text-[11px] font-semibold text-primary uppercase tracking-wider">
                          {faq.category}
                        </span>
                      )}
                      <p className="text-sm sm:text-base font-semibold text-text-primary">
                        {faq.question}
                      </p>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-text-secondary shrink-0 transition-transform ${
                        isExpanded ? "rotate-180 text-primary" : ""
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-4 pt-1 border-t border-border/60 bg-surface/40 text-xs sm:text-sm text-text-secondary leading-relaxed whitespace-pre-line">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default FAQ;
