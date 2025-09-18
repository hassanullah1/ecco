"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import UpdateProductForm from "../../../../../components/Products/UpdateProduct";

export default function ProductsPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id;
  
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
    fetchCategories();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      const response = await fetch(`/api/products/${productId}`);
      if (response.ok) {
        const data = await response.json();
        setProduct(data);
      } else {
        setMessage({ type: "danger", text: "Failed to fetch product details" });
        router.push("/admin/products");
      }
    } catch (error) {
      setMessage({ type: "danger", text: "Error fetching product details" });
      router.push("/admin/products");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/admin/categories");
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const handleUpdateProduct = async (data) => {
    if (!product) return;

    try {
      const response = await fetch(
        `/api/admin/products/${product.product_id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      );

      if (response.ok) {
        setMessage({ type: "success", text: "Product updated successfully!" });
        fetchProduct(); // Refresh the product data
      } else {
        const errorData = await response.json();
        setMessage({
          type: "danger",
          text: errorData.error || "Failed to update product",
        });
      }
    } catch (error) {
      setMessage({ type: "danger", text: "Failed to update product" });
    }
  };

  const handleDeleteImage = async (imageId) => {
    if (!product) return;

    try {
      const response = await fetch(
        `/api/admin/products/${product.product_id}/images/${imageId}`,
        { method: "DELETE" }
      );

      if (response.ok) {
        setMessage({ type: "success", text: "Image deleted successfully!" });
        fetchProduct(); // Refresh the product data
      } else {
        const errorData = await response.json();
        setMessage({
          type: "danger",
          text: errorData.error || "Failed to delete image",
        });
      }
    } catch (error) {
      setMessage({ type: "danger", text: "Failed to delete image" });
    }
  };

  const refreshCategories = async () => {
    await fetchCategories();
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Edit Product</h1>
        <Link href="/admin/products" className="btn btn-secondary">
          Back to Products
        </Link>
      </div>

      {message && (
        <div
          className={`alert alert-${message.type} alert-dismissible fade show`}
          role="alert"
        >
          {message.text}
          <button
            type="button"
            className="btn-close"
            onClick={() => setMessage(null)}
          ></button>
        </div>
      )}

      {product ? (
        <div className="card shadow-sm">
          <div className="card-body">
            <UpdateProductForm
              categories={categories}
              onSubmit={handleUpdateProduct}
              onRefreshCategories={refreshCategories}
              onDeleteImage={handleDeleteImage}
              initialData={product}
              isEditMode={true}
            />
          </div>
        </div>
      ) : (
        <div className="alert alert-danger">
          Product not found. Please check the URL or return to the products list.
        </div>
      )}
    </div>
  );
}