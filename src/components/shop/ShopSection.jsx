"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

const ShopSection = ( {category} ) => {
  const [grid, setGrid] = useState(false);
  const [active, setActive] = useState(false);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  

  useEffect(() => {
    const fetchData = async () => {
      try {
       const res = await fetch(`/api/shop?category=${category}`); // make sure API returns reviews as well
        const data = await res.json();
        setCategories(data.categories || []);
        setProducts(data.products || []);
      } catch (err) {
        console.error("Failed to fetch shop data:", err);
      }
    };
    fetchData();
  }, [ category]);

  const getAverageRating = (reviews) => {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
    return sum / reviews.length;
  };

  return (
    <section className="shop py-20">
      <div className={`side-overlay ${active && "show"}`}></div>
      <div className="container container-lg">
        <div className="row">
         

          {/* Content */}
          <div className="col-lg-12">
            {/* Top Controls */}
            <div className="flex-between gap-4 flex-wrap mb-20">
              <span className="text-gray-900">
                Showing {products.length} results
              </span>
              <div className="position-relative flex-align gap-16 flex-wrap">
                <div className="list-grid-btns flex-align gap-16">
                  <button
                    onClick={() => setGrid(true)}
                    type="button"
                    className={`w-44 h-44 flex-center border rounded-6 text-2xl list-btn border-gray-100 ${
                      grid && "border-main-600 text-white bg-main-600"
                    }`}
                  >
                    <i className="ph-bold ph-list-dashes" />
                  </button>
                  <button
                    onClick={() => setGrid(false)}
                    type="button"
                    className={`w-44 h-44 flex-center border rounded-6 text-2xl grid-btn border-gray-100 ${
                      !grid && "border-main-600 text-white bg-main-600"
                    }`}
                  >
                    <i className="ph ph-squares-four" />
                  </button>
                </div>
              </div>
            </div>

            {/* Products */}
            <div className={`list-grid-wrapper ${grid && "list-view"}`}>
              {products.map((product) => {
                const avgRating = getAverageRating(product.product_reviews);
                const reviewCount = product.product_reviews?.length || 0;

                return (
                  <div
                    key={product.id}
                    className="product-card h-100 p-16 border border-gray-100 hover-border-main-600 rounded-16 position-relative transition-2"
                  >
                    <Link
                      href={`/product-details/${product.id}`}
                      className="product-card__thumb flex-center rounded-8 bg-gray-50 position-relative"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-auto max-w-unset"
                      />
                    </Link>

                    <div className="product-card__content mt-16">
                      <h6 className="title text-lg fw-semibold mt-12 mb-8">
                        <Link
                          href={`/product-details/${product.id}`}
                          className="link text-line-2"
                        >
                          {product.name}
                        </Link>
                      </h6>

                      <div className="product-card__price my-20">
                        <span className="text-heading text-md fw-semibold">
                          ${product.price}{" "}
                          <span className="text-gray-500 fw-normal">/Qty</span>
                        </span>
                      </div>

                      {/* Reviews */}
                      <div className="flex-align gap-6 mb-12">
                        <span className="text-xs fw-bold text-gray-600">
                          {avgRating.toFixed(1)}
                        </span>
                        <span className="text-15 fw-bold text-warning-600 d-flex">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <i
                              key={i}
                              className={`ph-fill ph-star ${
                                i < Math.round(avgRating) ? "" : "text-gray-300"
                              }`}
                            />
                          ))}
                        </span>
                        <span className="text-xs fw-bold text-gray-600">
                          ({reviewCount})
                        </span>
                      </div>

                      <Link
                        href="/cart"
                        className="product-card__cart btn bg-gray-50 text-heading hover-bg-main-600 hover-text-white py-11 px-24 rounded-8 flex-center gap-8 fw-medium"
                      >
                        Add To Cart <i className="ph ph-shopping-cart" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ShopSection;
