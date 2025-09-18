// components/ProductListOne.jsx
"use client";
import React, { useEffect, useState } from "react";
import ProductCard from "./ProductCard";

const ProductListOne = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchProducts = async () => {
      try {
        const res = await fetch("/api/products");
        if (!res.ok) throw new Error("Failed to fetch products");
        const data = await res.json();
        if (mounted) setProducts(data);
      } catch (err) {
        console.error("Error fetching products:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchProducts();
    return () => {
      mounted = false;
    };
  }, []);

  // simple fallback skeleton if loading
  if (loading) {
    return (
      <div className="product mt-24">
        <div className="container container-lg">
          <div className="row gy-4 g-12">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="col-xxl-2 col-lg-3 col-sm-4 col-6">
                <div className="product-card px-8 py-16 border border-gray-100 rounded-16 position-relative transition-2 bg-gray-50">
                  <div style={{ height: 160, background: "#eee" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="product mt-24">
      <div className="container container-lg">
        <div className="row gy-4 g-12">
          {products.length ? (
            products.map((p) => <ProductCard key={p.id} product={p} />)
          ) : (
            <div className="col-12">
              <p>No products found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductListOne;
