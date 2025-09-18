"use client";

import { useState, useEffect, useCallback } from "react";
import { useDarkMode } from "../../context/DarkModeContext";
import Link from "next/link";
import { useRouter } from "next/navigation";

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
    image_url: string;
    is_main: boolean;
  }[];
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export default function ProductTable() {
  const router = useRouter();
  const { darkMode } = useDarkMode();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: "asc" | "desc";
  }>({ key: "created_at", direction: "desc" });
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [categories, setCategories] = useState<string[]>([]);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        search: searchTerm,
        category: selectedCategory,
        status: statusFilter,
        sortBy: sortConfig.key,
        sortOrder: sortConfig.direction,
      });

      const response = await fetch(`/api/admin/products?${params}`);
      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }
      const data = await response.json();
      setProducts(data.products);
      setPagination(data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  }, [
    pagination.page,
    pagination.limit,
    searchTerm,
    selectedCategory,
    statusFilter,
    sortConfig,
  ]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/admin/categories");
      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }
      const data = await response.json();
      setCategories(data.map((cat: any) => cat.name));
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts]);

  const handleDelete = async (productId: number) => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        fetchProducts();
      } else {
        const error = await res.json();
        alert("Failed to delete: " + error.error);
      }
    } catch (err) {
      console.error("Delete failed:", err);
      alert("An error occurred while deleting the product.");
    }
  };

  const requestSort = (key: string) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const handlePageChange = (pageNumber: number) => {
    setPagination((prev) => ({ ...prev, page: pageNumber }));
  };

  const handleItemsPerPageChange = (newLimit: number) => {
    setPagination((prev) => ({ ...prev, limit: newLimit, page: 1 }));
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
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold">Products</h2>
          <div>
            <button className="btn btn-outline-secondary me-2" disabled>
              <i className="bi bi-filter"></i> Filter
            </button>
            <button className="btn btn-primary" disabled>
              <i className="bi bi-plus-circle"></i> Add Product
            </button>
          </div>
        </div>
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
            <p className="mt-3">Loading products...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div
        className={`container-fluid p-4 ${
          darkMode ? "bg-gray-500 text-white" : "bg-gray-50 text-gray-900"
        }`}
        style={{ minHeight: "100vh" }}
      >
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold">Products</h2>
          <div>
            <button className="btn btn-outline-secondary me-2" disabled>
              <i className="bi bi-filter"></i> Filter
            </button>
            <button className="btn btn-primary" disabled>
              <i className="bi bi-plus-circle"></i> Add Product
            </button>
          </div>
        </div>
        <div
          className="alert alert-danger d-flex align-items-center"
          role="alert"
        >
          <i
            className="bi bi-exclamation-triangle-fill me-2"
            style={{ fontSize: "1.5rem" }}
          ></i>
          <div>
            <h5 className="alert-heading">Error Loading Products</h5>
            <p className="mb-0">{error}</p>
          </div>
        </div>
        <div className="text-center mt-4">
          <button
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            <i className="bi bi-arrow-clockwise me-2"></i>Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`container-fluid p-12 rounded ${
        darkMode ? "bg-gray-600 text-white" : "bg-gray-50 text-gray-900"
      }`}
      style={{ minHeight: "100vh" }}
    >
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css"
      />

      <div className="d-flex justify-content-between mb-10 align-items-center mb-4 flex-wrap gap-3">
        <h2 className="fw-bold mb-0">Products</h2>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <div className="input-group" style={{ width: "300px" }}>
            <span
              className={`input-group-text ${
                darkMode
                  ? "bg-gray-800 border-gray-700 text-white"
                  : "bg-white border-gray-300"
              }`}
            >
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              className={`form-control ${
                darkMode ? "bg-gray-800 border-gray-700 text-white" : ""
              }`}
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                className={`btn ${
                  darkMode ? "btn-outline-secondary text-white" : "btn-light"
                }`}
                onClick={() => setSearchTerm("")}
              >
                <i className="bi bi-x"></i>
              </button>
            )}
          </div>

          <div className="dropdown">
            <button
              className={`btn btn-outline-secondary dropdown-toggle ${
                darkMode ? "border-gray-700 text-white" : ""
              }`}
              type="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              <i className="bi bi-filter me-2"></i>
              Filter
            </button>
            <ul
              className={`dropdown-menu ${
                darkMode ? "bg-gray-800 text-white" : ""
              }`}
            >
              <li>
                <h6 className="dropdown-header">Category</h6>
                <div className="px-3 py-2">
                  <select
                    className={`form-select form-select-sm ${
                      darkMode ? "bg-gray-700 border-gray-600 text-white" : ""
                    }`}
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    <option value="all">All Categories</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </li>
              <li>
                <hr className="dropdown-divider" />
              </li>
              <li>
                <h6 className="dropdown-header">Status</h6>
                <div className="px-3 py-2">
                  <select
                    className={`form-select form-select-sm ${
                      darkMode ? "bg-gray-700 border-gray-600 text-white" : ""
                    }`}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="inStock">In Stock</option>
                    <option value="outOfStock">Out of Stock</option>
                  </select>
                </div>
              </li>
            </ul>
          </div>

          <div className="btn-group" role="group">
            <button
              type="button"
              className={`btn btn-outline-secondary ${
                viewMode === "list" ? "active" : ""
              } ${darkMode ? "bg-dark text-white border-white" : ""}`}
              onClick={() => setViewMode("list")}
            >
              <i className="bi bi-list-ul"></i>
            </button>

            <button
              type="button"
              className={`btn btn-outline-secondary ${
                viewMode === "grid" ? "active" : ""
              } ${darkMode ? "bg-dark text-white border-white" : ""}`}
              onClick={() => setViewMode("grid")}
            >
              <i className="bi bi-grid-3x3-gap"></i>
            </button>
          </div>

          <Link href="/admin/products/new">
            <button className="btn btn-primary">
              <i className="bi bi-plus-circle me-2"></i> Add Product
            </button>
          </Link>
        </div>
      </div>

      {/* Results and controls */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <p className={`mb-0 ${darkMode ? "text-gray-400" : "text-muted"}`}>
          Showing {products.length} of {pagination.total} products
        </p>

        <div className="d-flex align-items-center gap-2">
          <label
            className={`col-form-label me-2 ${darkMode ? "text-gray-400" : ""}`}
          >
            Show:
          </label>
          <select
            className={`form-select form-select-sm ${
              darkMode ? "bg-gray-700 border-gray-600 text-white" : ""
            }`}
            style={{ width: "80px" }}
            value={pagination.limit}
            onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
          >
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div
        className={`card rounded-lg border-0 shadow-sm rounded ${
          darkMode ? "bg-gray-400 text-white" : "bg-white"
        }`}
      >
        {viewMode === "list" ? (
          <div className="card-body p-0">
            <div className="table-responsive">
              <table
                className={`table table-hover mb-0 ${
                  darkMode ? "table-dark" : ""
                }`}
              >
                <thead
                  className={`${
                    darkMode ? "bg-gray-700 text-white" : "bg-light"
                  }`}
                >
                  <tr className="bg-gray-600">
                    <th
                      scope="col"
                      className="ps-4 py-3 cursor-pointer"
                      onClick={() => requestSort("name")}
                    >
                      Product{" "}
                      {sortConfig.key === "name" && (
                        <i
                          className={`bi bi-chevron-${
                            sortConfig.direction === "asc" ? "up" : "down"
                          } ms-1`}
                        ></i>
                      )}
                    </th>
                    <th
                      scope="col"
                      className="py-3 cursor-pointer"
                      onClick={() => requestSort("category")}
                    >
                      Category{" "}
                      {sortConfig.key === "category" && (
                        <i
                          className={`bi bi-chevron-${
                            sortConfig.direction === "asc" ? "up" : "down"
                          } ms-1`}
                        ></i>
                      )}
                    </th>
                    <th
                      scope="col"
                      className="py-3 cursor-pointer"
                      onClick={() => requestSort("price")}
                    >
                      Price{" "}
                      {sortConfig.key === "price" && (
                        <i
                          className={`bi bi-chevron-${
                            sortConfig.direction === "asc" ? "up" : "down"
                          } ms-1`}
                        ></i>
                      )}
                    </th>
                    <th
                      scope="col"
                      className="py-3 cursor-pointer"
                      onClick={() => requestSort("stock")}
                    >
                      Stock{" "}
                      {sortConfig.key === "stock" && (
                        <i
                          className={`bi bi-chevron-${
                            sortConfig.direction === "asc" ? "up" : "down"
                          } ms-1`}
                        ></i>
                      )}
                    </th>
                    <th
                      scope="col"
                      className="py-3 cursor-pointer"
                      onClick={() => requestSort("status")}
                    >
                      Status{" "}
                      {sortConfig.key === "status" && (
                        <i
                          className={`bi bi-chevron-${
                            sortConfig.direction === "asc" ? "up" : "down"
                          } ms-1`}
                        ></i>
                      )}
                    </th>
                    <th scope="col" className="pe-4 py-3 text-end">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const firstImage =
                      product.product_images.length > 0
                        ? `${product.product_images[0].image_url}`
                        : null;

                    const formattedPrice = new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: "USD",
                    }).format(Number(product.price));

                    const stockStatus =
                      product.stock_quantity > 0 ? "In Stock" : "Out of Stock";
                    const stockQuantity = product.stock_quantity;

                    return (
                      <tr key={product.product_id}>
                        <td className="ps-4">
                          <div className="d-flex align-items-center">
                            <div className="position-relative me-3">
                              {firstImage ? (
                                <img
                                  src={firstImage}
                                  className="rounded"
                                  style={{
                                    width: "60px",
                                    height: "60px",
                                    objectFit: "cover",
                                  }}
                                  alt={product.name}
                                  onError={(e) => {
                                    e.currentTarget.src =
                                      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiByeD0iNCIgZmlsbD0iI0U5RTlFOSIvPgo8cGF0aCBkPSJNMzAgMzVMMzUgMjVIMjVMMzAgMzVaIiBmaWxsPSIjQkRCREJEIi8+CjxjaXJjbGUgY3g9IjMwIiBjeT0iMjAiIHI9IjUiIGZpbGw9IiNCREJEQkQiLz4KPC9zdmc+";
                                    e.currentTarget.alt =
                                      "Product image not available";
                                  }}
                                />
                              ) : (
                                <div
                                  className="rounded d-flex align-items-center justify-content-center"
                                  style={{
                                    width: "60px",
                                    height: "60px",
                                    backgroundColor: darkMode
                                      ? "#374151"
                                      : "#f8f9fa",
                                    color: darkMode ? "#9ca3af" : "#6c757d",
                                  }}
                                >
                                  <i
                                    className="bi bi-image"
                                    style={{ fontSize: "1.5rem" }}
                                  ></i>
                                </div>
                              )}
                            </div>
                            <div>
                              <div className="fw-semibold">{product.name}</div>
                              <small
                                className={
                                  darkMode ? "text-gray-400" : "text-muted"
                                }
                              >
                                SKU: {product.sku}
                              </small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              darkMode
                                ? "bg-gray-700 text-white"
                                : "bg-light text-dark"
                            } rounded-pill`}
                          >
                            {product.categories?.name || "Uncategorized"}
                          </span>
                        </td>
                        <td className="fw-bold">{formattedPrice}</td>
                        <td>
                          <div className="d-flex align-items-center">
                            <div
                              className="progress me-2"
                              style={{ width: "80px", height: "6px" }}
                            >
                              <div
                                className={`progress-bar ${
                                  stockQuantity > 10
                                    ? "bg-success"
                                    : stockQuantity > 0
                                    ? "bg-warning"
                                    : "bg-danger"
                                }`}
                                role="progressbar"
                                style={{
                                  width: `${Math.min(stockQuantity, 100)}%`,
                                }}
                                aria-valuenow={stockQuantity}
                                aria-valuemin={0}
                                aria-valuemax={100}
                              ></div>
                            </div>
                            <span
                              className={`small ${
                                darkMode ? "text-gray-400" : "text-muted"
                              }`}
                            >
                              {stockQuantity}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              stockStatus === "In Stock"
                                ? "bg-success"
                                : "bg-danger"
                            } rounded-pill`}
                          >
                            <i
                              className={`bi ${
                                stockStatus === "In Stock"
                                  ? "bi-check-circle"
                                  : "bi-x-circle"
                              } me-1`}
                            ></i>
                            {stockStatus}
                          </span>
                        </td>
                        <td className="pe-4 text-end">
                          <div className="btn-group" role="group">
                            <button
                              type="button"
                              onClick={() =>
                                router.push(
                                  `/admin/products/update/${product.product_id}`
                                )
                              }
                              className={`btn btn-sm btn-outline-warning ${
                                darkMode
                                  ? "bg-yellow-500 text-white"
                                  : "text-muted"
                              }`}
                              title="Edit product"
                            >
                              <i className="bi bi-pencil-square"></i>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                router.push(
                                  `/admin/products/ProductDetail/${product.product_id}`
                                )
                              }
                              className={`btn btn-sm btn-outline-primary ${
                                darkMode
                                  ? "bg-green-400 text-white"
                                  : "text-muted"
                              }`}
                              title="View product"
                            >
                              <i className="bi bi-eye"></i>
                            </button>

                            <button
                              onClick={() => handleDelete(product.product_id)}
                              type="button"
                              className={`btn btn-sm btn-outline-danger ${
                                darkMode ? "text-white" : ""
                              }`}
                              title="Delete product"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {products.length === 0 && (
              <div className="text-center py-5">
                <i className="bi bi-search display-4 text-muted"></i>
                <h5 className="mt-3">No products found</h5>
                <p className="text-muted">
                  Try adjusting your search or filter to find what you're
                  looking for.
                </p>
                <button
                  className="btn btn-primary mt-2"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("all");
                    setStatusFilter("all");
                  }}
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="card-body">
            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4 g-4">
              {products.map((product) => {
                const firstImage =
                  product.product_images.length > 0
                    ? `${product.product_images[0].image_url}`
                    : "/assets/images/noimage.png";

                const formattedPrice = new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(Number(product.price));

                const stockStatus =
                  product.stock_quantity > 0 ? "In Stock" : "Out of Stock";

                return (
                  <div key={product.product_id} className="col">
                    <div
                      className={`card h-100 border-0 shadow-sm ${
                        darkMode ? "bg-gray-700 text-white" : ""
                      }`}
                    >
                      <div className="position-relative">
                        {firstImage ? (
                          <img
                            src={firstImage}
                            className="card-img-top rounded-top"
                            style={{ height: "180px", objectFit: "cover" }}
                            alt={product.name}
                            onError={(e) => {
                              e.currentTarget.src =
                                "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiByeD0iNCIgZmlsbD0iI0U5RTlFOSIvPgo8cGF0aCBkPSJNMzAgMzVMMzUgMjVIMjVMMzAgMzVaIiBmaWxsPSIjQkRCREJEIi8+CjxjaXJjbGUgY3g9IjMwIiBjeT0iMjAiIHI9IjUiIGZpbGw9IiNCREJEQkQiLz4KPC9zdmc+";
                              e.currentTarget.alt =
                                "Product image not available";
                            }}
                          />
                        ) : (
                          <div
                            className="rounded-top d-flex align-items-center justify-content-center"
                            style={{
                              height: "180px",
                              backgroundColor: darkMode ? "#374151" : "#f8f9fa",
                              color: darkMode ? "#9ca3af" : "#6c757d",
                            }}
                          >
                            <i
                              className="bi bi-image"
                              style={{ fontSize: "3rem" }}
                            ></i>
                          </div>
                        )}
                        <span
                          className={`position-absolute top-0 end-0 m-2 badge ${
                            stockStatus === "In Stock"
                              ? "bg-success"
                              : "bg-danger"
                          } rounded-pill`}
                        >
                          {stockStatus}
                        </span>
                      </div>
                      <div className="card-body">
                        <h5 className="card-title">{product.name}</h5>
                        <p
                          className={`card-text small ${
                            darkMode ? "text-gray-400" : "text-muted"
                          }`}
                        >
                          SKU: {product.sku}
                        </p>
                        <div className="d-flex justify-content-between align-items-center">
                          <span className="fw-bold">{formattedPrice}</span>
                          <span
                            className={`badge ${
                              darkMode
                                ? "bg-gray-600 text-white"
                                : "bg-light text-dark"
                            } rounded-pill`}
                          >
                            {product.categories?.name || "Uncategorized"}
                          </span>
                        </div>
                        <div className="mt-3">
                          <div className="d-flex align-items-center mb-2">
                            <small
                              className={`me-2 ${
                                darkMode ? "text-gray-400" : "text-muted"
                              }`}
                            >
                              Stock: {product.stock_quantity}
                            </small>
                            <div
                              className="progress flex-grow-1"
                              style={{ height: "4px" }}
                            >
                              <div
                                className={`progress-bar ${
                                  product.stock_quantity > 10
                                    ? "bg-success"
                                    : product.stock_quantity > 0
                                    ? "bg-warning"
                                    : "bg-danger"
                                }`}
                                role="progressbar"
                                style={{
                                  width: `${Math.min(
                                    product.stock_quantity,
                                    100
                                  )}%`,
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="card-footer bg-transparent d-flex justify-content-between">
                        <button
                          onClick={() =>
                            router.push(
                              `/admin/products/ProductDetail/${product.product_id}`
                            )
                          }
                          className="btn btn-sm btn-outline-primary"
                        >
                          <i className="bi bi-eye me-1"></i>
                        </button>
                        <button className="btn btn-sm btn-outline-secondary">
                          <i className="bi bi-pencil me-1"></i>
                        </button>
                        <button
                          onClick={() => handleDelete(product.product_id)}
                          className="btn btn-sm btn-outline-danger"
                        >
                          <i className="bi bi-trash me-1"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {products.length === 0 && (
              <div className="text-center py-5">
                <i className="bi bi-search display-4 text-muted"></i>
                <h5 className="mt-3">No products found</h5>
                <p className="text-muted">
                  Try adjusting your search or filter to find what you're
                  looking for.
                </p>
                <button
                  className="btn btn-primary mt-2"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("all");
                    setStatusFilter("all");
                  }}
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="card-footer bg-transparent d-flex justify-content-between align-items-center py-3 border-0">
            <div
              className={`small ${darkMode ? "text-gray-400" : "text-muted"}`}
            >
              Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
              {Math.min(pagination.page * pagination.limit, pagination.total)}{" "}
              of {pagination.total} entries
            </div>
            <nav aria-label="Product pagination">
              <ul className="pagination pagination-sm mb-0">
                <li
                  className={`page-item ${
                    pagination.page === 1 ? "disabled" : ""
                  }`}
                >
                  <button
                    className={`page-link ${
                      darkMode ? "bg-gray-700 text-white border-gray-600" : ""
                    }`}
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                  >
                    Previous
                  </button>
                </li>

                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(
                  (page) => (
                    <li
                      key={page}
                      className={`page-item ${
                        pagination.page === page ? "active" : ""
                      }`}
                    >
                      <button
                        className={`page-link ${
                          darkMode
                            ? "bg-gray-700 text-white border-gray-600"
                            : ""
                        }`}
                        onClick={() => handlePageChange(page)}
                      >
                        {page}
                      </button>
                    </li>
                  )
                )}

                <li
                  className={`page-item ${
                    pagination.page === pagination.pages ? "disabled" : ""
                  }`}
                >
                  <button
                    className={`page-link ${
                      darkMode ? "bg-gray-700 text-white border-gray-600" : ""
                    }`}
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.pages}
                  >
                    Next
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        )}
      </div>

      <style jsx>{`
        .cursor-pointer {
          cursor: pointer;
        }
        .bg-primary-100 {
          background-color: #e0e7ff;
        }
        .bg-primary-900 {
          background-color: #1e3a8a;
        }
        .bg-success-100 {
          background-color: #d1fae5;
        }
        .bg-green-900 {
          background-color: #14532d;
        }
        .text-green-300 {
          color: #86efac;
        }
        .bg-danger-100 {
          background-color: #fee2e2;
        }
        .bg-red-900 {
          background-color: #7f1d1d;
        }
        .text-red-300 {
          color: #fca5a5;
        }
        .bg-warning-100 {
          background-color: #fef3c7;
        }
        .bg-yellow-900 {
          background-color: #713f12;
        }
        .text-yellow-300 {
          color: #fde68a;
        }
        .text-blue-300 {
          color: #93c5fd;
        }
        .rounded-lg {
          border-radius: 12px;
        }
        .bg-gray-50 {
          background-color: #f9fafb;
        }
        .bg-gray-100 {
          background-color: #f3f4f6;
        }
        .bg-gray-200 {
          background-color: #e5e7eb;
        }
        .bg-gray-300 {
          background-color: #d1d5db;
        }
        .bg-gray-400 {
          background-color: #9ca3af;
        }
        .bg-gray-500 {
          background-color: #6b7280;
        }
        .bg-gray-600 {
          background-color: #4b5563;
        }
        .bg-gray-700 {
          background-color: #374151;
        }
        .bg-gray-800 {
          background-color: #1f2937;
        }
        .bg-gray-900 {
          background-color: #111827;
        }
        .text-primary {
          color: #4f46e5;
        }
        .text-success {
          color: #10b981;
        }
        .text-warning {
          color: #f59e0b;
        }
        .text-danger {
          color: #ef4444;
        }
        .border-gray-600 {
          border-color: #4b5563;
        }
        .border-gray-700 {
          border-color: #374151;
        }
      `}</style>
    </div>
  );
}
