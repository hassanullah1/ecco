"use client";

import { useState, useEffect, useCallback } from "react";
import { useDarkMode } from "../../../context/DarkModeContext";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Order {
  order_id: number;
  total_amount: number;
  status: string;
  order_date: Date;
  user_id: number;
  payment_id: number | null;
  shipping_address_id: number | null;
  tracking_number: string | null;
  users: {
    name: string;
    email: string;
  };
  payments_orders_payment_idTopayments: {
    payment_method: string;
    status: string;
  } | null;
  payments_payments_order_idToorders: {
    payment_method: string;
    status: string;
  }[];
  order_items: {
    quantity: number;
    price: number;
    products: {
      name: string;
      sku: string;
      product_images: {
        image_url: string;
        is_main: boolean;
      }[];
    };
  }[];
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export default function OrderTable() {
  const router = useRouter();
  const { darkMode } = useDarkMode();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: "asc" | "desc";
  }>({ key: "order_date", direction: "desc" });
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        search: searchTerm,
        status: selectedStatus,
        sortBy: sortConfig.key,
        sortOrder: sortConfig.direction,
      });

      const response = await fetch(`/api/admin/orders?${params}`);
      if (!response.ok) {
        throw new Error("Failed to fetch orders");
      }
      const data = await response.json();
      setOrders(data.orders);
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
    selectedStatus,
    sortConfig,
  ]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        fetchOrders(); // Refresh orders
      } else {
        const error = await res.json();
        alert("Failed to update status: " + error.error);
      }
    } catch (err) {
      console.error("Update failed:", err);
      alert("An error occurred while updating the order status.");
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
          <h2 className="fw-bold">Orders</h2>
          <div>
            <button className="btn btn-outline-secondary me-2" disabled>
              <i className="bi bi-filter"></i> Filter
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
            <p className="mt-3">Loading orders...</p>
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
          darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"
        }`}
        style={{ minHeight: "100vh" }}
      >
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold">Orders</h2>
          <div>
            <button className="btn btn-outline-secondary me-2" disabled>
              <i className="bi bi-filter"></i> Filter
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
            <h5 className="alert-heading">Error Loading Orders</h5>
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
      className={`container-fluid p-4 ${
        darkMode ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"
      }`}
      style={{ minHeight: "100vh" }}
    >
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css"
      />

      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <h2 className="fw-bold mb-0">Orders</h2>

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
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                className={`btn ${
                  darkMode ? "btn-outline-light text-white" : "btn-light"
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
                <h6 className="dropdown-header">Status</h6>
                <div className="px-3 py-2">
                  <select
                    className={`form-select form-select-sm ${
                      darkMode ? "bg-gray-700 border-gray-600 text-white" : ""
                    }`}
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Results and controls */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <p className={`mb-0 ${darkMode ? "text-gray-400" : "text-muted"}`}>
          Showing {orders.length} of {pagination.total} orders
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

      {/* Orders Table */}
      <div
        className={`card rounded-lg border-0 shadow-sm ${
          darkMode ? "bg-gray-800 text-white" : "bg-white"
        }`}
      >
        <div className="card-body p-0">
          <div className="table-responsive">
            <table
              className={`table table-hover mb-0 ${
                darkMode ? "table-dark" : ""
              }`}
            >
              <thead
                className={`${darkMode ? "bg-gray-700 text-white" : "bg-light"}`}
              >
                <tr>
                  <th
                    scope="col"
                    className="ps-4 py-3 cursor-pointer"
                    onClick={() => requestSort("order_id")}
                  >
                    Order ID{" "}
                    {sortConfig.key === "order_id" && (
                      <i
                        className={`bi bi-chevron-${
                          sortConfig.direction === "asc" ? "up" : "down"
                        } ms-1`}
                      ></i>
                    )}
                  </th>
                  <th scope="col" className="py-3">
                    Customer
                  </th>
                  <th
                    scope="col"
                    className="py-3 cursor-pointer"
                    onClick={() => requestSort("order_date")}
                  >
                    Date{" "}
                    {sortConfig.key === "order_date" && (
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
                    onClick={() => requestSort("total_amount")}
                  >
                    Amount{" "}
                    {sortConfig.key === "total_amount" && (
                      <i
                        className={`bi bi-chevron-${
                          sortConfig.direction === "asc" ? "up" : "down"
                        } ms-1`}
                      ></i>
                    )}
                  </th>
                  <th scope="col" className="py-3">
                    Payment
                  </th>
                  <th scope="col" className="py-3">
                    Status
                  </th>
                  <th scope="col" className="pe-4 py-3 text-end">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const formattedDate = new Date(
                    order.order_date
                  ).toLocaleDateString();
                  const formattedAmount = new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                  }).format(Number(order.total_amount));

                  // Get payment method (prioritize the direct payment relation)
                  const paymentMethod = 
                    order.payments_orders_payment_idTopayments?.payment_method || 
                    (order.payments_payments_order_idToorders.length > 0 
                      ? order.payments_payments_order_idToorders[0].payment_method 
                      : "N/A");

                  const getStatusClass = (status: string) => {
                    switch (status) {
                      case "pending":
                        return darkMode ? "bg-yellow-500 text-white" : "bg-warning text-dark";
                      case "paid":
                        return darkMode ? "bg-blue-500 text-white" : "bg-info text-dark";
                      case "shipped":
                        return darkMode ? "bg-indigo-500 text-white" : "bg-primary text-white";
                      case "delivered":
                        return darkMode ? "bg-green-500 text-white" : "bg-success text-white";
                      case "cancelled":
                        return darkMode ? "bg-red-500 text-white" : "bg-danger text-white";
                      default:
                        return darkMode ? "bg-gray-500 text-white" : "bg-secondary text-white";
                    }
                  };

                  return (
                    <tr key={order.order_id}>
                      <td className="ps-4 fw-semibold">#{order.order_id}</td>
                      <td>
                        <div>
                          <div className="fw-semibold">{order.users.name}</div>
                          <small
                            className={
                              darkMode ? "text-gray-400" : "text-muted"
                            }
                          >
                            {order.users.email}
                          </small>
                        </div>
                      </td>
                      <td>{formattedDate}</td>
                      <td className="fw-bold">{formattedAmount}</td>
                      <td>
                        <span
                          className={`badge ${
                            darkMode ? "bg-gray-600 text-white" : "bg-light text-dark"
                          } rounded-pill`}
                        >
                          {paymentMethod}
                        </span>
                      </td>
                      <td>
                        <select
                          className={`form-select form-select-sm ${getStatusClass(order.status)}`}
                          value={order.status}
                          onChange={(e) =>
                            handleStatusUpdate(order.order_id, e.target.value)
                          }
                          style={{ width: "auto", minWidth: "110px" }}
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="pe-4 text-end">
                        <div className="btn-group" role="group">
                          <button
                            type="button"
                            onClick={() =>
                              router.push(
                                `/admin/orders/${order.order_id}`
                              )
                            }
                            className={`btn btn-sm ${
                              darkMode 
                                ? "btn-outline-light text-white" 
                                : "btn-outline-primary"
                            }`}
                            title="View order details"
                          >
                            <i className="bi bi-eye"></i>
                          </button>
                          <button
                            type="button"
                            className={`btn btn-sm ${
                              darkMode 
                                ? "btn-outline-light text-white" 
                                : "btn-outline-secondary"
                            }`}
                            title="Edit order"
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            type="button"
                            className={`btn btn-sm ${
                              darkMode 
                                ? "btn-outline-light text-white" 
                                : "btn-outline-danger"
                            }`}
                            title="Delete order"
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

          {orders.length === 0 && (
            <div className="text-center py-5">
              <i className="bi bi-search display-4 text-muted"></i>
              <h5 className="mt-3">No orders found</h5>
              <p className="text-muted">
                Try adjusting your search or filter to find what you're looking
                for.
              </p>
              <button
                className="btn btn-primary mt-2"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedStatus("all");
                }}
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="card-footer bg-transparent d-flex justify-content-between align-items-center py-3 border-0">
            <div
              className={`small ${darkMode ? "text-gray-400" : "text-muted"}`}
            >
              Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
              {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
              {pagination.total} entries
            </div>
            <nav aria-label="Order pagination">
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
        .bg-yellow-500 {
          background-color: #eab308;
        }
        .bg-blue-500 {
          background-color: #3b82f6;
        }
        .bg-indigo-500 {
          background-color: #6366f1;
        }
        .bg-green-500 {
          background-color: #22c55e;
        }
        .bg-red-500 {
          background-color: #ef4444;
        }
      `}</style>
    </div>
  );
}