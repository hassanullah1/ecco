"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useUser } from "@/context/UserContext";

const RecommendedOne = () => {
  const [categories, setCategories] = useState([{ title: "All" }]);
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const { user } = useUser(); // get logged-in user from context

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/categories"),
        ]);

        const productsData = await productsRes.json();
        const categoriesData = await categoriesRes.json();

        setProducts(productsData);
        setCategories([{ title: "All" }, ...categoriesData]);
      } catch (err) {
        console.error("Failed to fetch:", err);
      }
    };

    fetchData();
  }, []);

  const filteredProducts =
    activeTab === "All"
      ? products
      : products.filter(
          (p) => p.category?.toLowerCase() === activeTab.toLowerCase()
        );

  // 🔥 Add to Cart function
  const handleAddToCart = async (productId) => {
    if (!user) {
      alert("Please login to add items to your cart");
      return;
    }

    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.user_id,
          productId,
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

  return (
    <section className="recommended">
      <div className="container container-lg">
        {/* Heading with Nav */}
        <div className="section-heading flex-between flex-wrap gap-16">
          <h5 className="mb-0">Recommended for you</h5>
          <ul className="nav common-tab nav-pills" role="tablist">
            {categories.map((cat) => (
              <li className="nav-item" key={cat.title} role="presentation">
                <button
                  className={`nav-link ${
                    activeTab === cat.title ? "active" : ""
                  }`}
                  type="button"
                  onClick={() => setActiveTab(cat.title)}
                >
                  {cat.title}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Products Grid */}
        <div className="tab-content">
          <div className="tab-pane fade show active">
            <div className="row g-12">
              {filteredProducts.length === 0 ? (
                <p className="text-center mt-4">No products found.</p>
              ) : (
                filteredProducts.map((product) => (
                  <div
                    className="col-xxl-2 col-lg-3 col-sm-4 col-6"
                    key={product.id}
                  >
                    <div className="product-card h-100 p-8 border border-gray-100 hover-border-main-600 rounded-16 position-relative transition-2">
                      <Link
                        href={`/product-details/${product.id}`}
                        className="product-card__thumb flex-center"
                      >
                        <img src={product.image} alt={product.name} />
                      </Link>
                      <div className="product-card__content p-sm-2">
                        <h6 className="title text-lg fw-semibold mt-12 mb-8">
                          <Link
                            href={`/product-details/${product.id}`}
                            className="link text-line-2"
                          >
                            {product.name}
                          </Link>
                        </h6>
                        <div className="flex-align gap-4">
                          <span className="text-main-600 text-md d-flex">
                            <i className="ph-fill ph-storefront" />
                          </span>
                          <span className="text-gray-500 text-xs">
                            {product.category || "Uncategorized"}
                          </span>
                        </div>
                        <div className="product-card__content mt-12">
                          <div className="product-card__price mb-8">
                            <span className="text-heading text-md fw-semibold">
                              ${product.price}{" "}
                              <span className="text-gray-500 fw-normal">
                                /Qty
                              </span>
                            </span>
                          </div>
                          <button
                            onClick={() => handleAddToCart(product.id)}
                            className="product-card__cart btn bg-main-50 text-main-600 hover-bg-main-600 hover-text-white py-11 px-24 rounded-pill flex-align gap-8 mt-24 w-100 justify-content-center"
                          >
                            Add To Cart <i className="ph ph-shopping-cart" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RecommendedOne;
