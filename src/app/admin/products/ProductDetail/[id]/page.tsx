"use client";

import { useState, useEffect } from "react";
import { useDarkMode } from "../../../../../context/DarkModeContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use } from "react";

interface Product {
  product_id: number;
  name: string;
  description: string | null;
  price: number;
  stock_quantity: number;
  category_id: number | null;
  sku: string;
  weight: number | null;
  height: number | null;
  width: number | null;
  length: number | null;
  is_active: boolean;
  created_at: Date | null;
  updated_at: Date | null;
  categories: {
    name: string;
  } | null;
  product_images: {
    image_id: number;
    image_url: string;
    alt_text: string | null;
    is_main: boolean;
  }[];
  product_reviews: {
    review_id: number;
    rating: number;
    comment: string | null;
    status: string;
    created_at: Date;
    users: {
      name: string;
      email: string;
    };
  }[];
}

export default function ProductDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { darkMode } = useDarkMode();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("details");
  const [selectedImage, setSelectedImage] = useState(0);
  const [reviewActionLoading, setReviewActionLoading] = useState<number | null>(
    null
  );

  const unwrappedParams = use(params);
  const productId = unwrappedParams.id;
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(
          `/api/admin/products/ProductDetail/${productId}`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch product");
        }
        const data = await response.json();
        setProduct(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  // Handle review status update
  const handleReviewStatusUpdate = async (reviewId: number, status: string) => {
    setReviewActionLoading(reviewId);
    try {
      const response = await fetch(`/api/admin/reviews/${reviewId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error("Failed to update review status");
      }

      // Update the local state to reflect the change
      if (product) {
        const updatedReviews = product.product_reviews.map((review) =>
          review.review_id === reviewId ? { ...review, status } : review
        );
        setProduct({ ...product, product_reviews: updatedReviews });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setReviewActionLoading(null);
    }
  };

  // Handle delete product
  const handleDeleteProduct = async () => {
    if (
      !confirm(
        "Are you sure you want to delete this product? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/products/${productId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete product");
      }

      router.push("/admin/products");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div
        className={`container-fluid p-4 ${
          darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"
        }`}
        style={{ minHeight: "100vh" }}
      >
        <div
          className="d-flex justify-content-center align-items-center"
          style={{ height: "50vh" }}
        >
          <div className="text-center">
            <div
              className="spinner-border text-primary"
              style={{ width: "3rem", height: "3rem" }}
              role="status"
            >
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3">Loading product details...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !product) {
    return (
      <div
        className={`container-fluid p-4 ${
          darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"
        }`}
        style={{ minHeight: "100vh" }}
      >
        <div
          className="alert alert-danger d-flex align-items-center"
          role="alert"
        >
          <i
            className="bi bi-exclamation-triangle-fill me-2"
            style={{ fontSize: "1.5rem" }}
          ></i>
          <div>
            <h5 className="alert-heading">Error Loading Product</h5>
            <p className="mb-0">{error || "Product not found"}</p>
          </div>
        </div>
        <div className="text-center mt-4">
          <Link href="/admin/products" className="btn btn-primary me-2">
            <i className="bi bi-arrow-left me-2"></i>Back to Products
          </Link>
          <button
            className="btn btn-secondary"
            onClick={() => window.location.reload()}
          >
            <i className="bi bi-arrow-clockwise me-2"></i>Try Again
          </button>
        </div>
      </div>
    );
  }

  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(product.price));

  const mainImage =
    product.product_images.find((img) => img.is_main) ||
    (product.product_images.length > 0 ? product.product_images[0] : null);

  return (
    <div
      className={`container-fluid p-4 ${
        darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"
      }`}
      style={{ minHeight: "100vh" }}
    >
      {/* Add Bootstrap Icons CSS if not already included */}
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css"
      />

      {/* Header with breadcrumb and actions */}
      <nav aria-label="breadcrumb" className="mb-4">
        <ol
          className={`breadcrumb ${
            darkMode ? "bg-gray-800" : "bg-light"
          } p-3 rounded`}
        >
          <li className="breadcrumb-item">
            <Link href="/admin" className={darkMode ? "text-white" : ""}>
              Dashboard
            </Link>
          </li>
          <li className="breadcrumb-item">
            <Link
              href="/admin/products"
              className={darkMode ? "text-white" : ""}
            >
              Products
            </Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Product Details</h2>
        <div className="d-flex gap-2">
          <Link
            href={`/admin/products/edit/${product.product_id}`}
            className="btn btn-primary"
          >
            <i className="bi bi-pencil me-2"></i>Edit Product
          </Link>
          <button
            className="btn btn-outline-danger"
            onClick={handleDeleteProduct}
          >
            <i className="bi bi-trash me-2"></i>Delete
          </button>
        </div>
      </div>

      {/* Product overview card */}
      <div
        className={`card mb-4 border-0 shadow-sm ${
          darkMode ? "bg-gray-800 text-white" : "bg-white"
        }`}
      >
        <div className="card-body">
          <div className="row">
            <div className="col-md-6">
              {/* Product image gallery */}
              {mainImage ? (
                <div className="mb-4">
                  <img
                    src={mainImage.image_url}
                    className="img-fluid rounded"
                    alt={mainImage.alt_text || product.name}
                    style={{ maxHeight: "400px", objectFit: "contain" }}
                    onError={(e) => {
                      e.currentTarget.src =
                        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiByeD0iNCIgZmlsbD0iI0U5RTlFOSIvPgo8cGF0aCBkPSJNMzAgMzVMMzUgMjVIMjVMMzAgMzVaIiBmaWxsPSIjQkRCREJEIi8+CjxjaXJjbGUgY3g9IjMwIiBjeT0iMjAiIHI9IjUiIGZpbGw9IiNCREJEQkQiLz4KPC9zdmc+";
                      e.currentTarget.alt = "Product image not available";
                    }}
                  />
                </div>
              ) : (
                <div
                  className="d-flex align-items-center justify-content-center bg-light rounded mb-4"
                  style={{ height: "300px" }}
                >
                  <i
                    className="bi bi-image text-muted"
                    style={{ fontSize: "3rem" }}
                  ></i>
                </div>
              )}

              {/* Thumbnail images */}
              {product.product_images.length > 1 && (
                <div className="d-flex gap-2 flex-wrap">
                  {product.product_images.map((image, index) => (
                    <div
                      key={image.image_id}
                      className={`border rounded p-1 cursor-pointer ${
                        selectedImage === index ? "border-primary" : ""
                      }`}
                      style={{ width: "80px", height: "80px" }}
                      onClick={() => setSelectedImage(index)}
                    >
                      <img
                        src={image.image_url}
                        className="img-fluid h-100 w-100 object-fit-cover rounded"
                        alt={image.alt_text || `${product.name} ${index + 1}`}
                        onError={(e) => {
                          e.currentTarget.src =
                            "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg0iNjAiIGhlaWdodD0iNjAiIHJ4PSI0IiBmaWxsPSIjRTlFOUU5Ii8+CjxwYXRoIGQ9Ik0zMCAzNUwzNSAyNUgyNUwzMCAzNVoiIGZpbGw9IiNCREJEQkQiLz4KPGNpcmNsZSBjeD0iMzAiIGN5PSIyMCIgcj0iNSIgZmlsbD0iI0JEQkRCRCIvPgo8L3N2Zz4=";
                          e.currentTarget.alt = "Thumbnail not available";
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="col-md-6">
              <h3 className="fw-bold">{product.name}</h3>
              <div className="d-flex align-items-center mb-3">
                <span
                  className={`badge ${
                    product.is_active ? "bg-success" : "bg-danger"
                  } me-2`}
                >
                  {product.is_active ? "Active" : "Inactive"}
                </span>
                <span
                  className={`badge ${
                    product.stock_quantity > 0 ? "bg-success" : "bg-danger"
                  }`}
                >
                  {product.stock_quantity > 0 ? "In Stock" : "Out of Stock"}
                </span>
              </div>

              <div className="mb-3">
                <span className="fw-bold fs-4">{formattedPrice}</span>
              </div>

              <div className="row mb-3">
                <div className="col-6">
                  <p className="mb-1">
                    <strong>SKU:</strong> {product.sku}
                  </p>
                </div>
                <div className="col-6">
                  <p className="mb-1">
                    <strong>Category:</strong>{" "}
                    {product.categories?.name || "Uncategorized"}
                  </p>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-6">
                  <p className="mb-1">
                    <strong>Stock:</strong> {product.stock_quantity} units
                  </p>
                </div>
                <div className="col-6">
                  <p className="mb-1">
                    <strong>Weight:</strong>{" "}
                    {product.weight ? `${product.weight} kg` : "N/A"}
                  </p>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-6">
                  <p className="mb-1">
                    <strong>Dimensions:</strong>{" "}
                    {product.length && product.width && product.height
                      ? `${product.length} x ${product.width} x ${product.height} cm`
                      : "N/A"}
                  </p>
                </div>
                <div className="col-6">
                  <p className="mb-1">
                    <strong>Created:</strong>{" "}
                    {product.created_at
                      ? new Date(product.created_at).toLocaleDateString()
                      : "N/A"}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <h5>Description</h5>
                <p className={darkMode ? "text-gray-400" : "text-muted"}>
                  {product.description || "No description available."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs for additional information */}
      <div
        className={`card border-0 shadow-sm ${
          darkMode ? "bg-gray-800 text-white" : "bg-white"
        }`}
      >
        <div className="card-header bg-transparent">
          <ul className="nav nav-tabs card-header-tabs">
            <li className="nav-item">
              <button
                className={`nav-link ${
                  activeTab === "details" ? "active" : ""
                } ${darkMode ? "text-white" : ""}`}
                onClick={() => setActiveTab("details")}
              >
                Product Details
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${
                  activeTab === "reviews" ? "active" : ""
                } ${darkMode ? "text-white" : ""}`}
                onClick={() => setActiveTab("reviews")}
              >
                Reviews ({product.product_reviews.length})
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${
                  activeTab === "inventory" ? "active" : ""
                } ${darkMode ? "text-white" : ""}`}
                onClick={() => setActiveTab("inventory")}
              >
                Inventory History
              </button>
            </li>
          </ul>
        </div>

        <div className="card-body">
          {activeTab === "details" && (
            <div className="row">
              <div className="col-md-6">
                <h5>Product Information</h5>
                <table className={`table ${darkMode ? "table-dark" : ""}`}>
                  <tbody>
                    <tr>
                      <th scope="row">Product ID</th>
                      <td>{product.product_id}</td>
                    </tr>
                    <tr>
                      <th scope="row">Name</th>
                      <td>{product.name}</td>
                    </tr>
                    <tr>
                      <th scope="row">SKU</th>
                      <td>{product.sku}</td>
                    </tr>
                    <tr>
                      <th scope="row">Category</th>
                      <td>{product.categories?.name || "Uncategorized"}</td>
                    </tr>
                    <tr>
                      <th scope="row">Status</th>
                      <td>
                        <span
                          className={`badge ${
                            product.is_active ? "bg-success" : "bg-danger"
                          }`}
                        >
                          {product.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="col-md-6">
                <h5>Pricing & Inventory</h5>
                <table className={`table ${darkMode ? "table-dark" : ""}`}>
                  <tbody>
                    <tr>
                      <th scope="row">Price</th>
                      <td>{formattedPrice}</td>
                    </tr>
                    <tr>
                      <th scope="row">Stock Quantity</th>
                      <td>
                        <span
                          className={
                            product.stock_quantity > 10
                              ? "text-success"
                              : product.stock_quantity > 0
                              ? "text-warning"
                              : "text-danger"
                          }
                        >
                          {product.stock_quantity} units
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">Weight</th>
                      <td>{product.weight ? `${product.weight} kg` : "N/A"}</td>
                    </tr>
                    <tr>
                      <th scope="row">Dimensions</th>
                      <td>
                        {product.length && product.width && product.height
                          ? `${product.length} x ${product.width} x ${product.height} cm`
                          : "N/A"}
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">Last Updated</th>
                      <td>
                        {product.updated_at
                          ? new Date(product.updated_at).toLocaleString()
                          : "N/A"}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "reviews" && (
            <div>
              <h5 className="mb-4">Customer Reviews</h5>

              {product.product_reviews.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-chat-square-text display-4 text-muted"></i>
                  <p className="mt-3">No reviews yet for this product.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className={`table ${darkMode ? "table-dark" : ""}`}>
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Rating</th>
                        <th>Comment</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {product.product_reviews.map((review) => (
                        <tr key={review.review_id}>
                          <td>
                            <div>
                              <div className="fw-semibold">
                                {review.users.name}
                              </div>
                              <small
                                className={
                                  darkMode ? "text-gray-400" : "text-muted"
                                }
                              >
                                {review.users.email}
                              </small>
                            </div>
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <span className="text-warning me-1">
                                <i className="bi bi-star-fill"></i>
                              </span>
                              <span>{review.rating}/5</span>
                            </div>
                          </td>
                          <td>
                            <div
                              className="text-truncate"
                              style={{ maxWidth: "200px" }}
                              title={review.comment || ""}
                            >
                              {review.comment || "No comment"}
                            </div>
                          </td>
                          <td>
                            {new Date(review.created_at).toLocaleDateString()}
                          </td>
                          <td>
                            <span
                              className={`badge ${
                                review.status === "approved"
                                  ? "bg-success"
                                  : review.status === "pending"
                                  ? "bg-warning"
                                  : "bg-danger"
                              }`}
                            >
                              {review.status}
                            </span>
                          </td>
                          <td>
                            <div className="btn-group" role="group">
                              {review.status !== "approved" && (
                                <button
                                  className="btn btn-sm btn-outline-success"
                                  onClick={() =>
                                    handleReviewStatusUpdate(
                                      review.review_id,
                                      "approved"
                                    )
                                  }
                                  disabled={
                                    reviewActionLoading === review.review_id
                                  }
                                >
                                  {reviewActionLoading === review.review_id ? (
                                    <span
                                      className="spinner-border spinner-border-sm"
                                      role="status"
                                    ></span>
                                  ) : (
                                    <i className="bi bi-check-lg"></i>
                                  )}
                                </button>
                              )}
                              {review.status !== "rejected" && (
                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() =>
                                    handleReviewStatusUpdate(
                                      review.review_id,
                                      "rejected"
                                    )
                                  }
                                  disabled={
                                    reviewActionLoading === review.review_id
                                  }
                                >
                                  {reviewActionLoading === review.review_id ? (
                                    <span
                                      className="spinner-border spinner-border-sm"
                                      role="status"
                                    ></span>
                                  ) : (
                                    <i className="bi bi-x-lg"></i>
                                  )}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === "inventory" && (
            <div className="text-center py-5">
              <i className="bi bi-clipboard-data display-4 text-muted"></i>
              <p className="mt-3">Inventory history feature coming soon.</p>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .cursor-pointer {
          cursor: pointer;
        }
        .object-fit-cover {
          object-fit: cover;
        }
        .bg-gray-50 {
          background-color: #f9fafb;
        }
        .bg-gray-800 {
          background-color: #1f2937;
        }
        .bg-gray-900 {
          background-color: #111827;
        }
        .text-gray-400 {
          color: #9ca3af;
        }
      `}</style>
    </div>
  );
}
