import { useState, useEffect, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  RefreshCw,
  CalendarCheck,
  Boxes,
  Wrench,
  Clock,
  Truck,
  ExternalLink,
  Search,
} from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import Skeleton from "../../components/common/Skeleton.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import InventorySummary from "../../components/inventory/InventorySummary.jsx";
import InventoryTable from "../../components/inventory/InventoryTable.jsx";
import OverdueRentals from "../../components/inventory/OverdueRentals.jsx";
import ReturnEquipmentModal from "../../components/inventory/ReturnEquipmentModal.jsx";
import dashboardService from "../../services/dashboardService.js";
import inventoryService from "../../services/inventoryService.js";
import categoryService from "../../services/categoryService.js";
import bookingService from "../../services/bookingService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDateTime } from "../../utils/formatDate.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

export const Inventory = () => {
  const navigate = useNavigate();
  const overdueSectionRef = useRef(null);

  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(true);

  const [categories, setCategories] = useState([]);

  const [inventory, setInventory] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [tableLoading, setTableLoading] = useState(true);
  const [tableError, setTableError] = useState(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortValue, setSortValue] = useState("name:asc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [overdueRentals, setOverdueRentals] = useState([]);
  const [overdueLoading, setOverdueLoading] = useState(true);
  const [overdueError, setOverdueError] = useState(null);

  // Individual product detail modal
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [productDetail, setProductDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);
  const [checkStartDate, setCheckStartDate] = useState("");
  const [checkEndDate, setCheckEndDate] = useState("");

  // Quick return modal triggered from OverdueRentals
  const [processingBookingId, setProcessingBookingId] = useState(null);
  const [returnModalBooking, setReturnModalBooking] = useState(null);
  const [returnModalOpen, setReturnModalOpen] = useState(false);

  const loadSummaryAndOverdue = useCallback(async () => {
    setSummaryLoading(true);
    setOverdueLoading(true);
    setOverdueError(null);

    try {
      const [sumRes, overdueRes] = await Promise.all([
        dashboardService.getSummary(),
        inventoryService.getOverdueRentals(),
      ]);
      setSummary(sumRes.data || null);
      setOverdueRentals(overdueRes.data || []);
    } catch (err) {
      setOverdueError(extractErrorMessage(err, "Failed to load inventory status."));
    } finally {
      setSummaryLoading(false);
      setOverdueLoading(false);
    }
  }, []);

  const loadInventoryTable = useCallback(async () => {
    setTableLoading(true);
    setTableError(null);
    const [sortBy, sortOrder] = sortValue.split(":");

    try {
      const res = await inventoryService.getInventoryOverview({
        search,
        category: categoryFilter,
        page,
        limit,
        sortBy,
        sortOrder,
      });
      setInventory(res.data?.inventory || []);
      setPagination(
        res.data?.pagination || {
          page,
          limit,
          total: 0,
          totalPages: 1,
        }
      );
    } catch (err) {
      setTableError(extractErrorMessage(err, "Failed to load warehouse inventory."));
    } finally {
      setTableLoading(false);
    }
  }, [search, categoryFilter, sortValue, page, limit]);

  useEffect(() => {
    categoryService
      .getCategories({ isActive: "true", limit: 100, sortBy: "name", sortOrder: "asc" })
      .then((res) => {
        setCategories(res.data?.categories || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      dashboardService.getSummary(),
      inventoryService.getOverdueRentals(),
    ])
      .then(([sumRes, overdueRes]) => {
        if (!isMounted) return;
        setOverdueError(null);
        setSummary(sumRes.data || null);
        setOverdueRentals(overdueRes.data || []);
      })
      .catch((err) => {
        if (!isMounted) return;
        setOverdueError(extractErrorMessage(err, "Failed to load inventory status."));
      })
      .finally(() => {
        if (isMounted) {
          setSummaryLoading(false);
          setOverdueLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const [sortBy, sortOrder] = sortValue.split(":");

    inventoryService
      .getInventoryOverview({
        search,
        category: categoryFilter,
        page,
        limit,
        sortBy,
        sortOrder,
      })
      .then((res) => {
        if (!isMounted) return;
        setTableError(null);
        setInventory(res.data?.inventory || []);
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
        setTableError(extractErrorMessage(err, "Failed to load warehouse inventory."));
      })
      .finally(() => {
        if (isMounted) setTableLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [search, categoryFilter, sortValue, page, limit]);

  const handleRefreshAll = async () => {
    await Promise.all([loadSummaryAndOverdue(), loadInventoryTable()]);
    toast.success("Inventory metrics refreshed");
  };

  const fetchProductDetail = useCallback(async (productId, startDate = "", endDate = "") => {
    setDetailLoading(true);
    setDetailError(null);
    try {
      const params = {};
      if (startDate && endDate) {
        params.startDate = new Date(startDate).toISOString();
        params.endDate = new Date(endDate).toISOString();
      }
      const res = await inventoryService.getProductInventoryDetail(productId, params);
      setProductDetail(res.data || null);
    } catch (err) {
      setDetailError(extractErrorMessage(err, "Failed to load equipment stock detail."));
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const handleInspectProduct = (productId) => {
    setSelectedProductId(productId);
    setProductDetail(null);
    setCheckStartDate("");
    setCheckEndDate("");
    setDetailModalOpen(true);
    fetchProductDetail(productId);
  };

  const handleCheckFutureAvailability = (e) => {
    e.preventDefault();
    if (!selectedProductId) return;
    if (!checkStartDate || !checkEndDate) {
      toast.error("Select both start and end dates to check availability.");
      return;
    }
    if (new Date(checkEndDate) <= new Date(checkStartDate)) {
      toast.error("End date must be strictly after start date.");
      return;
    }
    fetchProductDetail(selectedProductId, checkStartDate, checkEndDate);
  };

  const handleOpenOverdueReturn = async (bookingId) => {
    setProcessingBookingId(bookingId);
    try {
      const res = await bookingService.getBookingById(bookingId);
      if (res.data) {
        setReturnModalBooking(res.data);
        setReturnModalOpen(true);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, "Unable to open return form for this booking."));
    } finally {
      setProcessingBookingId(null);
    }
  };

  const handleReturnSuccess = async (res) => {
    toast.success(res.message || "Equipment return recorded successfully.");
    await Promise.all([loadSummaryAndOverdue(), loadInventoryTable()]);
  };

  const handleScrollToOverdue = () => {
    overdueSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory & Stock Pool"
        subtitle="Monitor real-time equipment allocation, reservations, active rentals, maintenance, and overdue returns"
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={handleRefreshAll}
            >
              Refresh
            </Button>

            <Button
              variant="primary"
              size="sm"
              icon={CalendarCheck}
              onClick={() => navigate("/admin/bookings")}
            >
              Manage Issue & Returns
            </Button>
          </>
        }
      />

      <InventorySummary
        summary={summary}
        overdueCount={overdueRentals.length}
        isLoading={summaryLoading}
        onOverdueClick={handleScrollToOverdue}
      />

      <InventoryTable
        inventory={inventory}
        pagination={pagination}
        categories={categories}
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        categoryFilter={categoryFilter}
        onCategoryChange={(val) => {
          setCategoryFilter(val);
          setPage(1);
        }}
        sortValue={sortValue}
        onSortChange={(val) => {
          setSortValue(val);
          setPage(1);
        }}
        onResetFilters={() => {
          setSearch("");
          setCategoryFilter("");
          setSortValue("name:asc");
          setPage(1);
        }}
        onPageChange={(newPage) => setPage(newPage)}
        onLimitChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
        onInspectProduct={handleInspectProduct}
        isLoading={tableLoading}
        error={tableError}
        onRetry={loadInventoryTable}
      />

      <div ref={overdueSectionRef}>
        <OverdueRentals
          overdueRentals={overdueRentals}
          isLoading={overdueLoading}
          error={overdueError}
          onRetry={loadSummaryAndOverdue}
          onProcessReturn={handleOpenOverdueReturn}
          processingBookingId={processingBookingId}
        />
      </div>

      {/* Individual Equipment Stock Detail Modal */}
      <Modal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title={
          productDetail?.product
            ? `${productDetail.product.name} (${productDetail.product.sku})`
            : "Equipment Inventory Pool"
        }
        description="Live quantity breakdown, active bookings holding stock, and ongoing maintenance"
        maxWidth="max-w-3xl"
      >
        {detailLoading && !productDetail ? (
          <div className="space-y-4">
            <Skeleton count={4} height="h-12" />
          </div>
        ) : detailError ? (
          <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-xs text-danger">
            {detailError}
          </div>
        ) : productDetail?.product ? (
          <div className="space-y-5 max-h-[75vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center">
              <div className="p-3 rounded-lg bg-surface border border-border">
                <p className="text-[11px] font-medium text-text-secondary">Total</p>
                <p className="text-lg font-bold text-text-primary mt-0.5">
                  {productDetail.product.totalQuantity}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                <p className="text-[11px] font-medium text-emerald-700">Available</p>
                <p className="text-lg font-bold text-emerald-800 mt-0.5">
                  {productDetail.product.availableQuantity}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                <p className="text-[11px] font-medium text-amber-700">Reserved</p>
                <p className="text-lg font-bold text-amber-800 mt-0.5">
                  {productDetail.product.reservedQuantity}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
                <p className="text-[11px] font-medium text-blue-700">On Rent</p>
                <p className="text-lg font-bold text-blue-800 mt-0.5">
                  {productDetail.product.issuedQuantity}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-100 border border-slate-200">
                <p className="text-[11px] font-medium text-slate-700">Maintenance</p>
                <p className="text-lg font-bold text-slate-900 mt-0.5">
                  {productDetail.product.maintenanceQuantity}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-red-50 border border-red-200">
                <p className="text-[11px] font-medium text-red-700">Damaged</p>
                <p className="text-lg font-bold text-red-800 mt-0.5">
                  {productDetail.product.damagedQuantity || 0}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary px-1">
              <span>
                Category:{" "}
                <strong className="text-text-primary">
                  {productDetail.product.category?.name || "Uncategorized"}
                </strong>
              </span>
              <span>
                Daily Rate:{" "}
                <strong className="text-text-primary">
                  {formatCurrency(productDetail.product.dailyRate || 0)}
                </strong>
              </span>
              <Link
                to={`/admin/products/${productDetail.product._id}`}
                className="text-primary hover:underline font-medium inline-flex items-center gap-1"
              >
                Product Catalog Page
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            {/* Future Date Window Availability Checker */}
            <form
              onSubmit={handleCheckFutureAvailability}
              className="p-3.5 rounded-xl bg-surface border border-border space-y-3"
            >
              <p className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5 text-primary" />
                Check Date-Range Availability
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                <div>
                  <label className="block text-[11px] font-medium text-text-secondary mb-1">
                    Start Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={checkStartDate}
                    onChange={(e) => setCheckStartDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-card border border-border rounded-lg focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-text-secondary mb-1">
                    End Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={checkEndDate}
                    onChange={(e) => setCheckEndDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-card border border-border rounded-lg focus:outline-none focus:border-primary"
                  />
                </div>
                <Button type="submit" size="sm" variant="outline" isLoading={detailLoading}>
                  Check Availability
                </Button>
              </div>

              {productDetail.futureAvailability && (
                <div className="p-2.5 rounded-lg bg-card border border-border flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-text-secondary">
                    Total Stock: <strong>{productDetail.futureAvailability.totalQuantity}</strong>{" "}
                    | Peak Committed / Damaged:{" "}
                    <strong>{productDetail.futureAvailability.peakReservedQuantity}</strong>
                  </span>
                  <span
                    className={`font-semibold ${
                      productDetail.futureAvailability.availableQuantity > 0
                        ? "text-emerald-700"
                        : "text-danger"
                    }`}
                  >
                    {productDetail.futureAvailability.availableQuantity} unit(s) free
                  </span>
                </div>
              )}
            </form>

            {/* Active Reservations */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                Confirmed Reservations ({productDetail.activeReservations?.length || 0})
              </h4>

              {productDetail.activeReservations?.length > 0 ? (
                <div className="border border-border rounded-lg divide-y divide-border">
                  {productDetail.activeReservations.map((resv) => (
                    <div
                      key={resv.bookingId}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <Link
                          to={`/admin/bookings/${resv.bookingId}`}
                          className="font-semibold text-text-primary hover:text-primary"
                        >
                          {resv.bookingNumber}
                        </Link>{" "}
                        <span className="text-text-secondary">
                          — {resv.customer?.name} ({resv.customer?.phone})
                        </span>
                        <p className="text-[11px] text-text-secondary mt-0.5">
                          {formatDateTime(resv.startDate)} → {formatDateTime(resv.endDate)}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-semibold shrink-0">
                        {resv.reservedQuantity} reserved
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-text-secondary italic">
                  No confirmed bookings currently reserving this item.
                </p>
              )}
            </div>

            {/* Active Issuances */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-blue-600" />
                Active Issuances / On Rent ({productDetail.activeIssuances?.length || 0})
              </h4>

              {productDetail.activeIssuances?.length > 0 ? (
                <div className="border border-border rounded-lg divide-y divide-border">
                  {productDetail.activeIssuances.map((iss) => (
                    <div
                      key={iss.bookingId}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/admin/bookings/${iss.bookingId}`}
                            className="font-semibold text-text-primary hover:text-primary"
                          >
                            {iss.bookingNumber}
                          </Link>
                          {iss.isOverdue && <StatusBadge status="overdue" />}
                        </div>
                        <span className="text-text-secondary">
                          {iss.customer?.name} ({iss.customer?.phone})
                        </span>
                        <p className="text-[11px] text-text-secondary mt-0.5">
                          Due back: {formatDateTime(iss.endDate)}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-semibold block">
                          {iss.pendingReturnQuantity} pending return
                        </span>
                        <span className="text-[11px] text-text-secondary">
                          ({iss.returnedQuantity}/{iss.issuedQuantity} returned)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-text-secondary italic">
                  No units currently issued out on rental.
                </p>
              )}
            </div>

            {/* Ongoing Maintenance */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-slate-600" />
                Ongoing Maintenance ({productDetail.ongoingMaintenance?.length || 0})
              </h4>

              {productDetail.ongoingMaintenance?.length > 0 ? (
                <div className="border border-border rounded-lg divide-y divide-border">
                  {productDetail.ongoingMaintenance.map((maint) => (
                    <div
                      key={maint._id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-medium text-text-primary">{maint.reason}</p>
                        <p className="text-[11px] text-text-secondary mt-0.5">
                          Est. completion: {formatDateTime(maint.endDate)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge status={maint.status} />
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 font-semibold text-text-primary">
                          {maint.quantity} unit(s)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-text-secondary italic">
                  No ongoing maintenance records for this product.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="p-6 text-center text-xs text-text-secondary">
            <Boxes className="w-6 h-6 mx-auto mb-2 opacity-60" />
            Select an equipment item to view stock pool details.
          </div>
        )}
      </Modal>

      <ReturnEquipmentModal
        isOpen={returnModalOpen}
        onClose={() => {
          setReturnModalOpen(false);
          setReturnModalBooking(null);
        }}
        booking={returnModalBooking}
        onSuccess={handleReturnSuccess}
      />
    </div>
  );
};

export default Inventory;
