import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Pencil, Ban, RotateCw } from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import Skeleton from "../../components/common/Skeleton.jsx";
import ErrorState from "../../components/common/ErrorState.jsx";
import Modal from "../../components/common/Modal.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import ProductDetailsCard from "../../components/products/ProductDetailsCard.jsx";
import ProductForm from "../../components/products/ProductForm.jsx";
import productService from "../../services/productService.js";
import categoryService from "../../services/categoryService.js";
import { extractErrorMessage } from "../../utils/errorHandler.js";

export const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [activeCategories, setActiveCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);

  const fetchProduct = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [prodRes, catRes] = await Promise.all([
        productService.getProductById(id),
        categoryService.getCategories({ isActive: "true", limit: 100 }),
      ]);
      setProduct(prodRes.data || null);
      setActiveCategories(catRes.data?.categories || []);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load product details."));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let isMounted = true;

    Promise.all([
      productService.getProductById(id),
      categoryService.getCategories({ isActive: "true", limit: 100 }),
    ])
      .then(([prodRes, catRes]) => {
        if (!isMounted) return;
        setError(null);
        setProduct(prodRes.data || null);
        setActiveCategories(catRes.data?.categories || []);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractErrorMessage(err, "Failed to load product details."));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    const res = await productService.updateProduct(id, payload);
    if (res.success && res.data) {
      setProduct(res.data);
      toast.success(res.message || "Product updated successfully.");
      setEditModalOpen(false);
    }
  };

  const handleConfirmDeactivate = async () => {
    setIsDeactivating(true);
    try {
      const res = await productService.deactivateProduct(id);
      if (res.success && res.data) {
        setProduct(res.data);
        toast.success(res.message || "Product safely deactivated.");
        setDeactivateOpen(false);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to deactivate product."));
    } finally {
      setIsDeactivating(false);
    }
  };

  const handleReactivate = async () => {
    try {
      const res = await productService.updateProduct(id, { isActive: true });
      if (res.success && res.data) {
        setProduct(res.data);
        toast.success("Product reactivated successfully.");
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to reactivate product."));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={product ? product.name : "Equipment Details"}
        subtitle="Inspect rental rates, asset valuation, and real-time fleet stock breakdown"
        breadcrumbs={
          <div className="flex items-center gap-1.5">
            <Link to="/admin/products" className="hover:text-text-primary transition-colors">
              Products
            </Link>
            <span>/</span>
            <span className="text-text-primary font-medium">
              {product?.sku || "Details"}
            </span>
          </div>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={ArrowLeft}
              onClick={() => navigate("/admin/products")}
            >
              Back to Products
            </Button>

            {product && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  icon={Pencil}
                  onClick={() => setEditModalOpen(true)}
                >
                  Edit
                </Button>

                {product.isActive ? (
                  <Button
                    variant="danger"
                    size="sm"
                    icon={Ban}
                    onClick={() => setDeactivateOpen(true)}
                  >
                    Deactivate
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    icon={RotateCw}
                    onClick={handleReactivate}
                  >
                    Reactivate
                  </Button>
                )}
              </>
            )}
          </>
        }
      />

      {isLoading ? (
        <div className="space-y-6">
          <div className="bg-card p-6 rounded-xl border border-border space-y-4">
            <Skeleton height="h-8" width="w-1/2" />
            <Skeleton count={3} height="h-4" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Skeleton height="h-28" className="rounded-xl" />
            <Skeleton height="h-28" className="rounded-xl" />
            <Skeleton height="h-28" className="rounded-xl" />
          </div>
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load product details"
          message={error}
          onRetry={fetchProduct}
        />
      ) : (
        <ProductDetailsCard product={product} />
      )}

      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Equipment Product"
        description="Update specifications, pricing rates, or total stock capacity."
        maxWidth="max-w-2xl"
      >
        <ProductForm
          initialProduct={product}
          activeCategories={activeCategories}
          onSubmitProduct={handleUpdate}
          onCancel={() => setEditModalOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        isOpen={deactivateOpen}
        onClose={() => setDeactivateOpen(false)}
        onConfirm={handleConfirmDeactivate}
        title="Deactivate Equipment"
        message={
          product
            ? `Deactivating '${product.name}' (${product.sku}) removes it from new bookings while preserving all historical bookings and invoices.`
            : ""
        }
        confirmText="Deactivate Equipment"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeactivating}
      />
    </div>
  );
};

export default ProductDetails;
