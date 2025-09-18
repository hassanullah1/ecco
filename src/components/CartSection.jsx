"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useUser } from "@/context/UserContext";
import QuantityControl from "../helper/QuantityControl";


const CartSection = () => {
  const { user } = useUser();


  console.log(user)


  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch cart
  const fetchCart = async () => {
    try {
    const res = await fetch(`/api/cart?userId=${user.user_id}`);
      const data = await res.json();
      console.log(data)
      setCartItems(data);
    } catch (err) {
      console.error("Cart fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Remove item
  const removeItem = async (cartId) => {
    try {
      await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cartId }),
      });
      setCartItems((prev) => prev.filter((item) => item.cart_id !== cartId));
    } catch (err) {
      console.error("Remove error:", err);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  if (loading) {
    return <p className="text-center py-40">Loading cart...</p>;
  }

  return (
    <section className="cart py-80">
      <div className="container container-lg">
        <div className="row gy-4">
          <div className="col-xl-9 col-lg-8">
            <div className="cart-table border border-gray-100 rounded-8 px-40 py-48">
              <div className="overflow-x-auto scroll-sm scroll-sm-horizontal">
                <table className="table style-three">
                  <thead>
                    <tr>
                      <th className="h6 mb-0 text-lg fw-bold">Delete</th>
                      <th className="h6 mb-0 text-lg fw-bold">Product Name</th>
                      <th className="h6 mb-0 text-lg fw-bold">Price</th>
                      <th className="h6 mb-0 text-lg fw-bold">Quantity</th>
                      <th className="h6 mb-0 text-lg fw-bold">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cartItems.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-20">
                          Your cart is empty.
                        </td>
                      </tr>
                    ) : (
                      cartItems.map((item) => {
                        const product = item.products;
                        const mainImage =
                          product?.product_images?.find((img) => img.is_main) ||
                          product?.product_images?.[0];

                        const reviews = product?.product_reviews || [];
                        const avgRating =
                          reviews.length > 0
                            ? (
                                reviews.reduce(
                                  (sum, r) => sum + (r.rating || 0),
                                  0
                                ) / reviews.length
                              ).toFixed(1)
                            : "0.0";

                        return (
                          <tr key={item.cart_id}>
                            <td>
                              <button
                                type="button"
                                onClick={() => removeItem(item.cart_id)}
                                className="remove-tr-btn flex-align gap-12 hover-text-danger-600"
                              >
                                <i className="ph ph-x-circle text-2xl d-flex" />
                                Remove
                              </button>
                            </td>
                            <td>
                              <div className="table-product d-flex align-items-center gap-24">
                                <Link
                                  href={`/product/${product.product_id}`}
                                  className="table-product__thumb border border-gray-100 rounded-8 flex-center"
                                >
                                  <img
                                    src={mainImage?.image_url || "/no-image.png"}
                                    alt={product.name}
                                    width={80}
                                  />
                                </Link>
                                <div className="table-product__content text-start">
                                  <h6 className="title text-lg fw-semibold mb-8">
                                    <Link
                                      href={`/product/${product.product_id}`}
                                      className="link text-line-2"
                                    >
                                      {product.name}
                                    </Link>
                                  </h6>
                                  <div className="flex-align gap-16 mb-16">
                                    <div className="flex-align gap-6">
                                      <span className="text-md fw-medium text-warning-600 d-flex">
                                        <i className="ph-fill ph-star" />
                                      </span>
                                      <span className="text-md fw-semibold text-gray-900">
                                        {avgRating}
                                      </span>
                                    </div>
                                    <span className="text-sm fw-medium text-gray-200">
                                      |
                                    </span>
                                    <span className="text-neutral-600 text-sm">
                                      {reviews.length} Reviews
                                    </span>
                                  </div>
                                  <div className="flex-align gap-16">
                                    <span className="badge bg-gray-100 text-sm">
                                      {product.categories?.name}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className="text-lg h6 mb-0 fw-semibold">
                                ${Number(product.price).toFixed(2)}
                              </span>
                            </td>
                            <td>
                              <QuantityControl initialQuantity={item.quantity} />
                            </td>
                            <td>
                              <span className="text-lg h6 mb-0 fw-semibold">
                                ${(Number(product.price) * item.quantity).toFixed(2)}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
              <div className="flex-between flex-wrap gap-16 mt-16">
                <div className="flex-align gap-16">
                  <input
                    type="text"
                    className="common-input"
                    placeholder="Coupon Code"
                  />
                  <button
                    type="submit"
                    className="btn btn-main py-18 w-100 rounded-8"
                  >
                    Apply Coupon
                  </button>
                </div>
                <button
                  type="submit"
                  className="text-lg text-gray-500 hover-text-main-600"
                >
                  Update Cart
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-xl-3 col-lg-4">
            <div className="cart-sidebar border border-gray-100 rounded-8 px-24 py-40">
              <h6 className="text-xl mb-32">Cart Totals</h6>
              <div className="bg-color-three rounded-8 p-24">
                <div className="mb-32 flex-between gap-8">
                  <span className="text-gray-900 font-heading-two">
                    Subtotal
                  </span>
                  <span className="text-gray-900 fw-semibold">
                    $
                    {cartItems
                      .reduce(
                        (sum, item) =>
                          sum +
                          Number(item.products.price) * item.quantity,
                        0
                      )
                      .toFixed(2)}
                  </span>
                </div>
                <div className="mb-32 flex-between gap-8">
                  <span className="text-gray-900 font-heading-two">
                    Estimated Delivery
                  </span>
                  <span className="text-gray-900 fw-semibold">Free</span>
                </div>
                <div className="mb-0 flex-between gap-8">
                  <span className="text-gray-900 font-heading-two">
                    Estimated Tax
                  </span>
                  <span className="text-gray-900 fw-semibold">USD 10.00</span>
                </div>
              </div>
              <div className="bg-color-three rounded-8 p-24 mt-24">
                <div className="flex-between gap-8">
                  <span className="text-gray-900 text-xl fw-semibold">
                    Total
                  </span>
                  <span className="text-gray-900 text-xl fw-semibold">
                    $
                    {(
                      cartItems.reduce(
                        (sum, item) =>
                          sum +
                          Number(item.products.price) * item.quantity,
                        0
                      ) + 10
                    ).toFixed(2)}
                  </span>
                </div>
              </div>
              <Link
                href="/checkout"
                className="btn btn-main mt-40 py-18 w-100 rounded-8"
              >
                Proceed to checkout
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CartSection;
