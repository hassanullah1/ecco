"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useDarkMode } from "../../../../context/DarkModeContext";

interface OrderItem {
  order_item_id: number;
  product_id: number;
  name: string;
  price: number;
  quantity: number;
  total: number;
}

interface ShippingAddress {
  address_id: number;
  address_line1: string;
  address_line2: string | null;
  city: string;
  province: string;
  phone: string;
  is_default: boolean;
}

interface Payment {
  payment_id: number;
  payment_method: string;
  amount: number;
  status: string;
  transaction_id: string | null;
  payment_date: string;
}

interface User {
  user_id: number;
  name: string;
  email: string;
  phone: string | null;
}

interface Order {
  order_id: number;
  user_id: number;
  total_amount: number;
  status: string;
  order_date: string;
  tracking_number: string | null;
  shipping_address_id: number;
  user: User;
  shipping_address: ShippingAddress;
  order_items: OrderItem[];
  payment: Payment;
}

export default function OrderEditPage() {
  const params = useParams();
  const router = useRouter();
  const { darkMode } = useDarkMode();
  const orderId = params.id;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: string; text: string } | null>(
    null
  );
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`);
      if (response.ok) {
        const data = await response.json();
        setOrder(data);
      } else {
        setMessage({ type: "danger", text: "Failed to fetch order details" });
        router.push("/admin/orders");
      }
    } catch (error) {
      setMessage({ type: "danger", text: "Error fetching order details" });
      router.push("/admin/orders");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!order) return;

    setUpdating(true);
    try {
      const response = await fetch(`/api/admin/orders/${order.order_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        setMessage({
          type: "success",
          text: "Order status updated successfully!",
        });
        fetchOrder(); // Refresh the order data
      } else {
        const errorData = await response.json();
        setMessage({
          type: "danger",
          text: errorData.error || "Failed to update order status",
        });
      }
    } catch (error) {
      setMessage({ type: "danger", text: "Failed to update order status" });
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdateTracking = async (trackingNumber: string) => {
    if (!order) return;

    setUpdating(true);
    try {
      const response = await fetch(
        `/api/admin/orders/${order.order_id}/tracking`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tracking_number: trackingNumber }),
        }
      );

      if (response.ok) {
        setMessage({
          type: "success",
          text: "Tracking number updated successfully!",
        });
        fetchOrder(); // Refresh the order data
      } else {
        const errorData = await response.json();
        setMessage({
          type: "danger",
          text: errorData.error || "Failed to update tracking number",
        });
      }
    } catch (error) {
      setMessage({ type: "danger", text: "Failed to update tracking number" });
    } finally {
      setUpdating(false);
    }
  };

  const handleProcessRefund = async () => {
    if (!order) return;

    if (!confirm("Are you sure you want to process a refund for this order?")) {
      return;
    }

    setUpdating(true);
    try {
      const response = await fetch(
        `/api/admin/orders/${order.order_id}/refund`,
        {
          method: "POST",
        }
      );

      if (response.ok) {
        setMessage({ type: "success", text: "Refund processed successfully!" });
        fetchOrder(); // Refresh the order data
      } else {
        const errorData = await response.json();
        setMessage({
          type: "danger",
          text: errorData.error || "Failed to process refund",
        });
      }
    } catch (error) {
      setMessage({ type: "danger", text: "Failed to process refund" });
    } finally {
      setUpdating(false);
    }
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
        <h1>Order #{order?.order_id}</h1>
        <Link href="/admin/orders" className="btn btn-secondary">
          Back to Orders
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

      {order ? (
        <div className="row">
          <div className="col-md-8">
            <div
              className={`card shadow-sm mb-4 ${
                darkMode ? "bg-dark text-light" : ""
              }`}
            >
              <div
                className={`card-header ${
                  darkMode ? "bg-secondary" : "bg-light"
                }`}
              >
                <h5 className="card-title mb-0">Order Details</h5>
              </div>
              <div className="card-body">
                <div className="row mb-3">
                  <div className="col-md-6">
                    <strong>Order Date:</strong>{" "}
                    {new Date(order.order_date).toLocaleString()}
                  </div>
                  <div className="col-md-6">
                    <strong>Order Status:</strong>
                    <select
                      className={`form-select d-inline-block w-auto ms-2 ${
                        darkMode ? "bg-dark text-light border-secondary" : ""
                      }`}
                      value={order.status}
                      onChange={(e) => handleUpdateStatus(e.target.value)}
                      disabled={updating}
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="mb-3">
                  <strong>Tracking Number:</strong>
                  <div className="input-group mt-1">
                    <input
                      type="text"
                      className={`form-control ${
                        darkMode ? "bg-dark text-light border-secondary" : ""
                      }`}
                      value={order.tracking_number || ""}
                      onChange={(e) =>
                        setOrder({ ...order, tracking_number: e.target.value })
                      }
                      placeholder="Enter tracking number"
                    />
                    <button
                      className="btn btn-primary"
                      onClick={() =>
                        handleUpdateTracking(order.tracking_number || "")
                      }
                      disabled={updating}
                    >
                      {updating ? "Updating..." : "Update"}
                    </button>
                  </div>
                </div>

                <h6 className="mt-4 mb-3">Order Items</h6>
                <div className="table-responsive">
                  <table className={`table ${darkMode ? "table-dark" : ""}`}>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.order_items.map((item) => (
                        <tr key={item.order_item_id}>
                          <td>{item.name}</td>
                          <td>${item.price.toFixed(2)}</td>
                          <td>{item.quantity}</td>
                          <td>${item.total.toFixed(2)}</td>
                        </tr>
                      ))}
                      <tr>
                        <td colSpan={3} className="text-end">
                          <strong>Total Amount:</strong>
                        </td>
                        <td>
                          <strong>${order.total_amount.toFixed(2)}</strong>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div
              className={`card shadow-sm mb-4 ${
                darkMode ? "bg-dark text-light" : ""
              }`}
            >
              <div
                className={`card-header ${
                  darkMode ? "bg-secondary" : "bg-light"
                }`}
              >
                <h5 className="card-title mb-0">Payment Information</h5>
              </div>
              <div className="card-body">
                {order.payment ? (
                  <>
                    <div className="row mb-2">
                      <div className="col-md-6">
                        <strong>Payment Method:</strong>{" "}
                        {order.payment.payment_method}
                      </div>
                      <div className="col-md-6">
                        <strong>Payment Status:</strong>
                        <span
                          className={`badge ms-2 ${
                            order.payment.status === "completed"
                              ? "bg-success"
                              : order.payment.status === "pending"
                              ? "bg-warning"
                              : order.payment.status === "failed"
                              ? "bg-danger"
                              : "bg-info"
                          }`}
                        >
                          {order.payment.status}
                        </span>
                      </div>
                    </div>
                    <div className="row mb-2">
                      <div className="col-md-6">
                        <strong>Amount:</strong> ${order.payment.amount}
                      </div>
                      <div className="col-md-6">
                        <strong>Payment Date:</strong>{" "}
                        {new Date(order.payment.payment_date).toLocaleString()}
                      </div>
                    </div>
                    {order.payment.transaction_id && (
                      <div className="mb-2">
                        <strong>Transaction ID:</strong>{" "}
                        {order.payment.transaction_id}
                      </div>
                    )}
                    {order.payment.status === "completed" &&
                      order.status !== "cancelled" && (
                        <button
                          className="btn btn-danger mt-3"
                          onClick={handleProcessRefund}
                          disabled={updating}
                        >
                          {updating ? "Processing..." : "Process Refund"}
                        </button>
                      )}
                  </>
                ) : (
                  <p>No payment information available</p>
                )}
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div
              className={`card shadow-sm mb-4 ${
                darkMode ? "bg-dark text-light" : ""
              }`}
            >
              <div
                className={`card-header ${
                  darkMode ? "bg-secondary" : "bg-light"
                }`}
              >
                <h5 className="card-title mb-0">Customer Information</h5>
              </div>
              <div className="card-body">
                <h6>{order.user.name}</h6>
                <p>
                  Email: {order.user.email}
                  <br />
                  {order.user.phone && `Phone: ${order.user.phone}`}
                </p>
              </div>
            </div>

            <div
              className={`card shadow-sm ${
                darkMode ? "bg-dark text-light" : ""
              }`}
            >
              <div
                className={`card-header ${
                  darkMode ? "bg-secondary" : "bg-light"
                }`}
              >
                <h5 className="card-title mb-0">Shipping Address</h5>
              </div>
              <div className="card-body">
                {order.shipping_address ? (
                  <p>
                    {order.shipping_address.address_line1}
                    <br />
                    {order.shipping_address.address_line2 && (
                      <>
                        {order.shipping_address.address_line2}
                        <br />
                      </>
                    )}
                    {order.shipping_address.city},{" "}
                    {order.shipping_address.province}
                    <br />
                    Phone: {order.shipping_address.phone}
                  </p>
                ) : (
                  <p className="text-muted">No shipping address available</p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="alert alert-danger">
          Order not found. Please check the URL or return to the orders list.
        </div>
      )}
    </div>
  );
}
