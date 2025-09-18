"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useUser } from "@/context/UserContext";

const ProductCard = ({ product }) => {

  console.log(product)
  const { user } = useUser();
  const { id, name, description, price, stock, category, image } = product;
  console.log(image)

  const oldPrice = (parseFloat(price) * 1.6).toFixed(2);
  const [isFavorite, setIsFavorite] = useState(false);

  const handleAddToCart = async () => {
    if (!user) {
      alert("Please login to add items to your cart");
      return;
    }

    try {
      const res = await fetch("/api/cart/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.user_id,
          productId: id,
          quantity: 1,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add to cart");

      alert("Item added to cart!");
    } catch (err) {
      console.error(err);
      alert("Could not add to cart");
    }
  };

  const handleToggleFavorite = async () => {
    if (!user) {
      alert("Please login to manage favorites");
      return;
    }

    try {
      if (isFavorite) {
        // remove from favorites
        await fetch("/api/favorites", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user.user_id, productId: id }),
        });
        setIsFavorite(false);
      } else {
        // add to favorites
        await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user.user_id, productId: id }),
        });
        setIsFavorite(true);
      }
    } catch (err) {
      console.error(err);
      alert("Error updating favorites");
    }
  };

  return (
    <div className="col-xxl-2 col-lg-3 col-sm-4 col-6">
      <div className="product-card px-8 py-16 border border-gray-100 hover-border-main-600 rounded-16 position-relative transition-2">
        {/* Cart Button */}
        <button
          onClick={handleAddToCart}
          className="product-card__cart btn bg-main-50 text-main-600 hover-bg-main-600 hover-text-white py-11 px-24 rounded-pill flex-align gap-8 position-absolute inset-block-start-0 inset-inline-end-0 me-16 mt-16"
        >
          Add <i className="ph ph-shopping-cart" />
        </button>

        {/* Favorite Button */}
        <button
          onClick={handleToggleFavorite}
          className="absolute top-3 left-3 text-xl"
        >
          <i
            className={`ph ${isFavorite ? "ph-heart-fill text-red-500" : "ph-heart text-gray-400"}`}
          />
        </button>

        <Link href={`/product-details/${id}`} className="product-card__thumb flex-center">
          <img src={image} alt={name} />
        </Link>

        <div className="product-card__content mt-12">
          <div className="product-card__price mb-16">
            <span className="text-gray-400 text-md fw-semibold text-decoration-line-through">
              ${oldPrice}
            </span>
            <span className="text-heading text-md fw-semibold ">
              ${parseFloat(price).toFixed(2)}{" "}
              <span className="text-gray-500 fw-normal">/Qty</span>
            </span>
          </div>

          <div className="flex-align gap-6">
            <span className="text-xs fw-bold text-gray-600">4.8</span>
            <span className="text-15 fw-bold text-warning-600 d-flex">
              <i className="ph-fill ph-star" />
            </span>
            <span className="text-xs fw-bold text-gray-600">(17k)</span>
          </div>

          <h6 className="title text-lg fw-semibold mt-12 mb-8">
            <Link href={`/product-details/${id}`} className="link text-line-2">
              {name}
            </Link>
          </h6>

          <div className="flex-align gap-4">
            <span className="text-main-600 text-md d-flex">
              <i className="ph-fill ph-storefront" />
            </span>
            <span className="text-gray-500 text-xs">
              {category ?? "Default Store"}
            </span>
          </div>

          <div className="mt-12">
            <div
              className="progress w-100 bg-color-three rounded-pill h-4"
              role="progressbar"
              aria-label="stock"
              aria-valuenow={(stock / (stock + 20 || 1)) * 100}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="progress-bar bg-main-600 rounded-pill"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((stock / (stock + 20 || 1)) * 100)
                  )}%`,
                }}
              />
            </div>
            <span className="text-gray-900 text-xs fw-medium mt-8">
              In stock: {stock}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
