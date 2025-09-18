"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDarkMode } from '../../context/DarkModeContext';

interface Category {
  category_id: number;
  name: string;
  description: string | null;
  parent_category_id: number | null;
}

interface ProductImage {
  id?: number;
  url: string;
  alt_text?: string;
  is_primary?: boolean;
}

interface ProductFormData {
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  category_id: number | null;
  sku: string;
  weight: number | null;
  height: number | null;
  width: number | null;
  length: number | null;
  is_active: boolean;
  images: ProductImage[];
}

interface ProductFormProps {
  categories: Category[];
  onSubmit: (data: ProductFormData) => Promise<void>;
  onRefreshCategories?: () => Promise<void>;
  onDeleteImage?: (imageId: number) => Promise<void>;
  initialData?: any;
  isEditMode?: boolean;
}

export default function ProductForm({ 
  categories, 
  onSubmit, 
  onRefreshCategories, 
  onDeleteImage,
  initialData, 
  isEditMode = false 
}: ProductFormProps) {
  const { darkMode } = useDarkMode();
  const [selectedParentCategory, setSelectedParentCategory] = useState<number | null>(null);
  const [childCategories, setChildCategories] = useState<Category[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryDescription, setNewCategoryDescription] = useState("");
  const [productImages, setProductImages] = useState<ProductImage[]>(initialData?.images || []);
  const [uploadingImages, setUploadingImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [deletingImageId, setDeletingImageId] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { isDirty, isValid }
  } = useForm<ProductFormData>({
    defaultValues: {
      name: initialData?.name || "",
      description: initialData?.description || "",
      price: initialData?.price ? Number(initialData.price) : 0,
      stock_quantity: initialData?.stock_quantity || 0,
      category_id: initialData?.category_id || null,
      sku: initialData?.sku || "",
      weight: initialData?.weight ? Number(initialData.weight) : null,
      height: initialData?.height ? Number(initialData.height) : null,
      width: initialData?.width ? Number(initialData.width) : null,
      length: initialData?.length ? Number(initialData.length) : null,
      is_active: initialData?.is_active !== undefined ? initialData.is_active : true,
      images: initialData?.images || [],
    },
  });

  const isActive = watch("is_active");
  const categoryId = watch("category_id");

  // Set initial images when initialData changes
  useEffect(() => {
    if (initialData?.images) {
      setProductImages(initialData.images);
      setValue("images", initialData.images);
    }
    
    if (initialData?.category_id) {
      const category = categories.find((cat) => cat.category_id === initialData.category_id);
      if (category && category.parent_category_id) {
        setSelectedParentCategory(category.parent_category_id);
      } else if (category) {
        setSelectedParentCategory(category.category_id);
      }
    }
  }, [initialData, categories, setValue]);

  // Group categories by parent
  const parentCategories = categories.filter((cat) => cat.parent_category_id === null);
  
  // Update child categories when parent category changes
  useEffect(() => {
    if (selectedParentCategory) {
      const children = categories.filter((cat) => cat.parent_category_id === selectedParentCategory);
      setChildCategories(children);
      
      // If there's only one child category, auto-select it
      if (children.length === 1) {
        setValue("category_id", children[0].category_id);
      } else {
        setValue("category_id", null);
      }
    } else {
      setChildCategories([]);
      setValue("category_id", null);
    }
  }, [selectedParentCategory, categories, setValue]);

  // Handle image selection
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    const newUploadingImages: File[] = [];
    const newImagePreviews: string[] = [];
    
    Array.from(files).forEach(file => {
      newUploadingImages.push(file);
      
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          newImagePreviews.push(e.target.result as string);
          setImagePreviews(prev => [...prev, e.target?.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
    
    setUploadingImages(prev => [...prev, ...newUploadingImages]);
  };

  // Remove selected image (before upload)
  const removeImagePreview = (index: number) => {
    setUploadingImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  // Remove uploaded image
  const removeProductImage = async (index: number, imageId?: number) => {
    if (imageId && onDeleteImage) {
      setDeletingImageId(imageId);
      try {
        await onDeleteImage(imageId);
        const newImages = [...productImages];
        newImages.splice(index, 1);
        setProductImages(newImages);
        setValue("images", newImages);
      } catch (error) {
        console.error("Failed to delete image:", error);
      } finally {
        setDeletingImageId(null);
      }
    } else {
      const newImages = [...productImages];
      newImages.splice(index, 1);
      setProductImages(newImages);
      setValue("images", newImages);
    }
  };

  // Set primary image
  const setPrimaryImage = (index: number) => {
    const newImages = productImages.map((img, i) => ({
      ...img,
      is_primary: i === index
    }));
    setProductImages(newImages);
    setValue("images", newImages);
  };

  // Upload images to server
  const uploadImages = async (): Promise<ProductImage[]> => {
    if (uploadingImages.length === 0) return productImages;
    
    const uploadedImages: ProductImage[] = [...productImages];
    
    for (const file of uploadingImages) {
      const formData = new FormData();
      formData.append("image", file);
      
      try {
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        
        if (response.ok) {
          const data = await response.json();
          uploadedImages.push({
            url: data.url,
            alt_text: file.name,
            is_primary: uploadedImages.length === 0
          });
        } else {
          console.error("Failed to upload image");
        }
      } catch (error) {
        console.error("Error uploading image:", error);
      }
    }
    
    // Reset uploading state
    setUploadingImages([]);
    setImagePreviews([]);
    
    return uploadedImages;
  };

  const validateForm = (data: ProductFormData): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!data.name.trim()) {
      newErrors.name = "Product name is required";
    }
    
    if (data.price <= 0) {
      newErrors.price = "Price must be positive";
    }
    
    if (data.stock_quantity < 0) {
      newErrors.stock_quantity = "Stock quantity cannot be negative";
    }
    
    if (!data.sku.trim()) {
      newErrors.sku = "SKU is required";
    }
    
    if (data.weight !== null && data.weight < 0) {
      newErrors.weight = "Weight must be positive";
    }
    
    if (data.height !== null && data.height < 0) {
      newErrors.height = "Height must be positive";
    }
    
    if (data.width !== null && data.width < 0) {
      newErrors.width = "Width must be positive";
    }
    
    if (data.length !== null && data.length < 0) {
      newErrors.length = "Length must be positive";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFormSubmit = async (data: ProductFormData) => {
    if (!validateForm(data)) return;
    
    setIsSubmitting(true);
    try {
      // Upload images first
      const uploadedImages = await uploadImages();
      
      // Update form data with images
      const formDataWithImages = {
        ...data,
        images: uploadedImages
      };
      
      await onSubmit(formDataWithImages);
      if (!initialData) {
        reset();
        setSelectedParentCategory(null);
        setProductImages([]);
      }
    } catch (error) {
      console.error("Failed to submit form:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddCategory = async () => {
    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newCategoryName,
          description: newCategoryDescription,
          parent_category_id: selectedParentCategory
        }),
      });

      if (response.ok) {
        await onRefreshCategories?.();
        setShowCategoryModal(false);
        setNewCategoryName("");
        setNewCategoryDescription("");
      } else {
        alert("Failed to add category");
      }
    } catch (error) {
      console.error("Error adding category:", error);
      alert("Error adding category");
    }
  };

  return (
    <div className={`card ${darkMode ? ' text-light' : ''}`}>
      <div className={`card-header ${darkMode ? 'bg-secondary' : 'bg-light'}`}>
        <h5 className="card-title mb-0">
          {isEditMode ? "Edit Product" : "Add New Product"}
        </h5>
      </div>
      <form onSubmit={handleSubmit(handleFormSubmit)} className={`card-body `}  style={{ backgroundColor: darkMode ? "#4f744bff" : "#884565" }}>
        {/* Product Name */}
        <div className="mb-3">
          <label className="form-label">
            Product Name <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            placeholder="Enter product name"
            className={`form-control ${errors.name ? 'is-invalid' : ''} ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}
            {...register("name", { required: true })}
          />
          {errors.name && (
            <div className="invalid-feedback">{errors.name}</div>
          )}
        </div>

        {/* Description */}
        <div className="mb-3">
          <label className="form-label">
            Description
          </label>
          <textarea
            rows={4}
            placeholder="Enter product description"
            className={`form-control ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}
            {...register("description")}
          ></textarea>
        </div>

        {/* Image Upload */}
        <div className="mb-3">
          <label className="form-label">
            Product Images
          </label>
          <div className="mb-3">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageSelect}
              className={`form-control ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}
            />
          </div>
          
          {/* Image Previews (uploading) */}
          {imagePreviews.length > 0 && (
            <div className="mb-3">
              <h6 className="mb-2">New Images (to be uploaded)</h6>
              <div className="d-flex flex-wrap gap-2">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="position-relative">
                    <img 
                      src={preview} 
                      alt={`Preview ${index}`} 
                      className="img-thumbnail"
                      style={{ height: '80px', width: '80px', objectFit: 'cover' }}
                    />
                    <button
                      type="button"
                      className="btn btn-danger btn-sm position-absolute top-0 end-0 rounded-circle"
                      style={{ transform: 'translate(30%, -30%)', width: '24px', height: '24px' }}
                      onClick={() => removeImagePreview(index)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Existing/Uploaded Images */}
          {productImages.length > 0 && (
            <div>
              <h6 className="mb-2">Product Images</h6>
              <div className="d-flex flex-wrap gap-2">
                {productImages.map((image, index) => (
                  <div key={index} className="position-relative">
                    <img 
                      src={image.url} 
                      alt={image.alt_text || `Product image ${index}`} 
                      className="img-thumbnail"
                      style={{ height: '80px', width: '80px', objectFit: 'cover' }}
                    />
                    {image.is_primary && (
                      <span className="position-absolute top-0 start-0 badge bg-primary">
                        Primary
                      </span>
                    )}
                    <div className="position-absolute top-50 start-50 translate-middle d-flex gap-1 opacity-0 hover-opacity">
                      <button
                        type="button"
                        disabled={deletingImageId === image.id}
                        className="btn btn-light btn-sm rounded-circle d-flex align-items-center justify-content-center"
                        style={{ width: '24px', height: '24px' }}
                        onClick={() => removeProductImage(index, image.id)}
                      >
                        {deletingImageId === image.id ? "..." : "×"}
                      </button>
                      {!image.is_primary && (
                        <button
                          type="button"
                          className="btn btn-light btn-sm rounded-circle d-flex align-items-center justify-content-center"
                          style={{ width: '24px', height: '24px' }}
                          onClick={() => setPrimaryImage(index)}
                          title="Set as primary"
                        >
                          ★
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="row mb-3">
          {/* Price */}
          <div className="col-md-6">
            <label className="form-label">
              Price <span className="text-danger">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              placeholder="0.00"
              className={`form-control ${errors.price ? 'is-invalid' : ''} ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}
              {...register("price", { valueAsNumber: true, required: true })}
            />
            {errors.price && (
              <div className="invalid-feedback">{errors.price}</div>
            )}
          </div>

          {/* Stock Quantity */}
          <div className="col-md-6">
            <label className="form-label">
              Stock Quantity <span className="text-danger">*</span>
            </label>
            <input
              type="number"
              placeholder="0"
              className={`form-control ${errors.stock_quantity ? 'is-invalid' : ''} ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}
              {...register("stock_quantity", { valueAsNumber: true, required: true })}
            />
            {errors.stock_quantity && (
              <div className="invalid-feedback">{errors.stock_quantity}</div>
            )}
          </div>
        </div>

        {/* Category Selection */}
        <div className="mb-3">
          <label className="form-label">
            Category
          </label>
          <div className="row g-3">
            {/* Parent Category */}
            <div className="col-md-6">
              <select
                className={`form-select ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}
                value={selectedParentCategory || ""}
                onChange={(e) => setSelectedParentCategory(e.target.value ? Number(e.target.value) : null)}
              >
                <option value="">Select Parent Category</option>
                {parentCategories.map((category) => (
                  <option key={category.category_id} value={category.category_id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Child Category */}
            <div className="col-md-6">
              <div className="input-group">
                <select
                  className={`form-select ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}
                  {...register("category_id", { valueAsNumber: true })}
                >
                  <option value="">Select Subcategory</option>
                  {childCategories.map((category) => (
                    <option key={category.category_id} value={category.category_id}>
                      {category.name}
                    </option>
                  ))}
                  {!selectedParentCategory && (
                    <option value="">First select a parent category</option>
                  )}
                </select>
                <button 
                  type="button" 
                  className={`btn ${darkMode ? 'btn-outline-light' : 'btn-outline-secondary'}`}
                  onClick={() => setShowCategoryModal(true)}
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* SKU */}
        <div className="mb-3">
          <label className="form-label">
            SKU <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            placeholder="Enter SKU"
            className={`form-control ${errors.sku ? 'is-invalid' : ''} ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}
            {...register("sku", { required: true })}
          />
          {errors.sku && (
            <div className="invalid-feedback">{errors.sku}</div>
          )}
        </div>

        {/* Dimensions */}
        <div className="mb-3">
          <label className="form-label">
            Dimensions (optional)
          </label>
          <div className="row g-2">
            <div className="col-6 col-md-3">
              <input
                type="number"
                step="0.01"
                placeholder="Weight"
                className={`form-control ${errors.weight ? 'is-invalid' : ''} ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}
                {...register("weight", { valueAsNumber: true })}
              />
              {errors.weight && (
                <div className="invalid-feedback">{errors.weight}</div>
              )}
            </div>
            <div className="col-6 col-md-3">
              <input
                type="number"
                step="0.01"
                placeholder="Height"
                className={`form-control ${errors.height ? 'is-invalid' : ''} ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}
                {...register("height", { valueAsNumber: true })}
              />
              {errors.height && (
                <div className="invalid-feedback">{errors.height}</div>
              )}
            </div>
            <div className="col-6 col-md-3">
              <input
                type="number"
                step="0.01"
                placeholder="Width"
                className={`form-control ${errors.width ? 'is-invalid' : ''} ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}
                {...register("width", { valueAsNumber: true })}
              />
              {errors.width && (
                <div className="invalid-feedback">{errors.width}</div>
              )}
            </div>
            <div className="col-6 col-md-3">
              <input
                type="number"
                step="0.01"
                placeholder="Length"
                className={`form-control ${errors.length ? 'is-invalid' : ''} ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}
                {...register("length", { valueAsNumber: true })}
              />
              {errors.length && (
                <div className="invalid-feedback">{errors.length}</div>
              )}
            </div>
          </div>
        </div>

        {/* Active Status */}
        <div className="mb-3">
          <div className="form-check form-switch">
            <input
              type="checkbox"
              className="form-check-input"
              role="switch"
              {...register("is_active")}
            />
            <label className="form-check-label">
              Product is active
            </label>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary"
        >
          {isSubmitting ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Processing...
            </>
          ) : isEditMode ? "Update Product" : "Add Product"}
        </button>
      </form>

      {/* Category Modal */}
      {showCategoryModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className={`modal-content ${darkMode ? 'bg-dark text-light' : ''}`}>
              <div className={`modal-header ${darkMode ? 'bg-secondary border-secondary' : ''}`}>
                <h5 className="modal-title">Add New Category</h5>
                <button 
                  type="button" 
                  className={`btn-close ${darkMode ? 'btn-close-white' : ''}`} 
                  onClick={() => setShowCategoryModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Category Name</label>
                  <input
                    type="text"
                    className={`form-control ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea
                    className={`form-control ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}
                    value={newCategoryDescription}
                    onChange={(e) => setNewCategoryDescription(e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Parent Category</label>
                  <select
                    className={`form-select ${darkMode ? 'bg-dark text-light border-secondary' : ''}`}
                    value={selectedParentCategory || ""}
                    onChange={(e) => setSelectedParentCategory(e.target.value ? Number(e.target.value) : null)}
                  >
                    <option value="">None (Top-level Category)</option>
                    {parentCategories.map((category) => (
                      <option key={category.category_id} value={category.category_id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className={`modal-footer ${darkMode ? 'bg-dark border-secondary' : ''}`}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowCategoryModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleAddCategory}
                >
                  Add Category
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}