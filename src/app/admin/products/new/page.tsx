"use client";

import { useState, useEffect } from "react";
import ProductForm from "../../../../components/Products/ProducForm";


interface Category {
  category_id: number;
  name: string;
  description: string | null;
  parent_category_id: number | null;
}

export default function AddProductPage() {
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    // Fetch categories from API
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/admin/categories');
        if (response.ok) {
          const data = await response.json();
          setCategories(data);
        } else {
          console.error('Failed to fetch categories');
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, []);

  const handleSubmit = async (data: any) => {
    try {
      const response = await fetch('/api/admin/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setMessage({ type: "success", text: "Product saved successfully!" });
      } else {
        const errorData = await response.json();
        setMessage({ type: "error", text: errorData.error || "Failed to save product. Please try again." });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Failed to save product. Please try again." });
    }
  };

  const refreshCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Error refreshing categories:', error);
    }
  };

  return (
    <div>
     
      
      {message && (
        <div className={`mb-4 p-3 rounded-md ${message.type === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
          {message.text}
        </div>
      )}
      
      <ProductForm 
        categories={categories} 
        onSubmit={handleSubmit}
        onRefreshCategories={refreshCategories}
      />
    </div>
  );
}