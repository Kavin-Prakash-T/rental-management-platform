import { useState, useEffect, useCallback } from "react";
import { Package, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import SearchBar from "../common/SearchBar.jsx";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import ErrorState from "../common/ErrorState.jsx";
import ProductCard from "./ProductCard.jsx";
import publicService from "../../services/publicService.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

export const Products = ({ categories = [], businessPhone = "" }) => {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortValue, setSortValue] = useState("createdAt:desc");
  const [page, setPage] = useState(1);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const [sortBy, sortOrder] = sortValue.split(":");

    try {
      const res = await publicService.getPublicProducts({
        search,
        category: selectedCategory,
        page,
        limit: 9,
        sortBy,
        sortOrder,
      });

      setProducts(res.data?.products || []);
      setPagination(
        res.data?.pagination || {
          page,
          limit: 9,
          total: 0,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to load equipment catalog."));
    } finally {
      setIsLoading(false);
    }
  }, [search, selectedCategory, sortValue, page]);

  useEffect(() => {
    let isMounted = true;
    const [sortBy, sortOrder] = sortValue.split(":");

    publicService
      .getPublicProducts({
        search,
        category: selectedCategory,
        page,
        limit: 9,
        sortBy,
        sortOrder,
      })
      .then((res) => {
        if (!isMounted) return;
        setError(null);
        setProducts(res.data?.products || []);
        setPagination(
          res.data?.pagination || {
            page,
            limit: 9,
            total: 0,
            totalPages: 1,
          }
        );
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Unable to load equipment catalog."));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [search, selectedCategory, sortValue, page]);

  const hasFilters =
    Boolean(search) ||
    Boolean(selectedCategory) ||
    sortValue !== "createdAt:desc";

  const handleReset = () => {
    setSearch("");
    setSelectedCategory("");
    setSortValue("createdAt:desc");
    setPage(1);
  };

  return (
    <section id="products" className="py-12 sm:py-16 bg-white border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7 sm:space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
              Rental Catalog
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
              Equipment Catalog & Rental Rates
            </h2>
            <p className="text-sm text-text-secondary">
              Browse active rental gear with transparent daily and hourly rates. Contact our desk to confirm availability for your event dates.
            </p>
          </div>

          <p className="text-xs font-medium text-text-secondary shrink-0">
            {pagination.total} item(s) listed
          </p>
        </div>

        {/* Search, Category Filter & Sort */}
        <div className="bg-surface p-4 rounded-2xl border border-border space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <SearchBar
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search equipment name or description..."
              containerClassName="w-full sm:max-w-sm"
            />

            <div className="flex items-center gap-3 flex-wrap w-full sm:w-auto">
              <div className="flex items-center gap-2 bg-white border border-border rounded-lg px-3 py-2 text-xs w-full sm:w-auto justify-between sm:justify-start">
                <span className="font-semibold text-text-secondary shrink-0">Sort:</span>
                <select
                  value={sortValue}
                  onChange={(e) => {
                    setSortValue(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Sort public equipment catalog"
                  className="bg-transparent text-text-primary font-medium focus:outline-none cursor-pointer w-full sm:w-auto"
                >
                  <option value="createdAt:desc">Featured / Newest</option>
                  <option value="name:asc">Name (A–Z)</option>
                  <option value="dailyRate:asc">Daily Rate (Low–High)</option>
                  <option value="dailyRate:desc">Daily Rate (High–Low)</option>
                </select>
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-white hover:bg-slate-50 text-xs font-medium text-text-primary transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("");
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  selectedCategory === ""
                    ? "bg-primary text-white border-primary"
                    : "bg-white text-text-secondary border-border hover:border-primary/40 hover:text-text-primary"
                }`}
              >
                All Categories
              </button>

              {categories.map((cat) => (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat._id);
                    setPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    selectedCategory === cat._id
                      ? "bg-primary text-white border-primary"
                      : "bg-white text-text-secondary border-border hover:border-primary/40 hover:text-text-primary"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Catalog Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="p-5 rounded-2xl border border-border bg-white space-y-3"
              >
                <Skeleton height="h-5" width="w-28" />
                <Skeleton height="h-6" width="w-3/4" />
                <Skeleton count={2} height="h-4" />
                <Skeleton height="h-9" />
              </div>
            ))}
          </div>
        ) : error ? (
          <ErrorState
            title="Unable to load equipment catalog"
            message={error}
            onRetry={fetchProducts}
          />
        ) : products.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No equipment matches your filter"
            description={
              hasFilters
                ? "Try clearing your search or selecting another category."
                : "Our rental catalog is currently being updated. Contact us directly for equipment availability."
            }
            actionLabel={hasFilters ? "Show All Equipment" : undefined}
            onAction={hasFilters ? handleReset : undefined}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {products.map((prod) => (
                <ProductCard
                  key={prod._id}
                  product={prod}
                  businessPhone={businessPhone}
                />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-border text-xs text-text-secondary">
                <span>
                  Page <strong className="text-text-primary">{pagination.page}</strong> of{" "}
                  <strong className="text-text-primary">{pagination.totalPages}</strong>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-text-primary font-medium cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>

                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-text-primary font-medium cursor-pointer"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default Products;
