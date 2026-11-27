import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import AdminProductList from "./adminProductList";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./AdminProduct.css";

function AdminProduct() {
  const navigate = useNavigate();
  const formRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [product, setProduct] = useState({
    name: "",
    price: "",
    description: "",
    image: null,
    category: "",
    stock: "",
  });

  const resetForm = () => {
    setProduct({
      name: "",
      price: "",
      description: "",
      image: null,
      category: "",
      stock: "",
    });

    setPreview("");
    setEditingId(null);

    if (formRef.current) {
      formRef.current.reset();
    }
  };

  // Handle input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be below 5 MB");
      e.target.value = "";
      return;
    }

    setProduct((prev) => ({
      ...prev,
      image: file,
    }));

    setPreview(URL.createObjectURL(file));
  };

  // EDIT PRODUCT
  const handleEdit = (selectedProduct) => {
    setEditingId(selectedProduct._id);

    setProduct({
      name: selectedProduct.name,
      price: selectedProduct.price,
      description: selectedProduct.description,
      image: null,
      category: selectedProduct.category,
      stock: selectedProduct.stock,
    });

    setPreview(
      selectedProduct.image
        ? `http://localhost:3000${selectedProduct.image}`
        : ""
    );

    if (formRef.current) {
      formRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  // ADD / UPDATE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !product.name.trim() ||
      product.price === "" ||
      !product.description.trim() ||
      !product.category ||
      product.stock === ""
    ) {
      toast.error("Please fill all fields");
      return;
    }

    if (!editingId && !product.image) {
      toast.error("Please select product image");
      return;
    }

    if (
      !Number.isFinite(Number(product.price)) ||
      Number(product.price) <= 0 ||
      !Number.isFinite(Number(product.stock)) ||
      Number(product.stock) < 0
    ) {
      toast.error("Enter valid price and stock");
      return;
    }

    const token = localStorage.getItem("accessToken");

    if (!token) {
      toast.error("Please login as admin");
      navigate("/login");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("name", product.name);
      formData.append("price", product.price);
      formData.append("description", product.description);
      formData.append("category", product.category);
      formData.append("stock", product.stock);

      // Image தேர்வு செய்திருந்தால் மட்டும் அனுப்பும்
      if (product.image) {
        formData.append("image", product.image);
      }

      let response;

      if (editingId) {
        // UPDATE
        response = await api.put(
          `/product/${editingId}`,
          formData
        );
      } else {
        // ADD
        response = await api.post("/product", formData);
      }

      toast.success(
        response.data.message ||
          (editingId
            ? "Product updated successfully"
            : "Product added successfully")
      );

      resetForm();

      // Refresh product list
      window.dispatchEvent(new Event("product-added"));

    } catch (error) {
      console.log("Product Submit Error:", error);
      console.log("Backend:", error.response?.data);

      toast.error(
        error.response?.data?.message || "Failed to save product"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-product-page">
      <ToastContainer position="top-right" />

      <h2>{editingId ? "Update Product" : "Add New Product"}</h2>

      <form ref={formRef} onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Product Name"
          value={product.name}
          onChange={handleChange}
        />

        <input
          type="number"
          name="price"
          placeholder="Price"
          min="0"
          value={product.price}
          onChange={handleChange}
        />

        <textarea
          name="description"
          placeholder="Description"
          value={product.description}
          onChange={handleChange}
        />

        <label>Product Image</label>

        <input
          type="file"
          name="image"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageChange}
        />

        {preview && (
          <div>
            <img
              src={preview}
              alt="Product Preview"
              style={{
                width: "150px",
                height: "150px",
                objectFit: "cover",
                marginTop: "10px",
              }}
            />
          </div>
        )}

        <select
          name="category"
          value={product.category}
          onChange={handleChange}
        >
          <option value="">Select Category</option>
          <option value="Electronics">Electronics</option>
          <option value="Fashion">Fashion</option>
          <option value="Groceries">Groceries</option>
          <option value="Home Essentials">Home Essentials</option>
          <option value="Beauty">Beauty</option>
          <option value="Sports">Sports</option>
        </select>

        <input
          type="number"
          name="stock"
          placeholder="Stock"
          min="0"
          value={product.stock}
          onChange={handleChange}
        />

        <button type="submit" disabled={loading}>
          {loading
            ? editingId
              ? "Updating..."
              : "Adding..."
            : editingId
            ? "Update Product"
            : "Add Product"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={resetForm}
            disabled={loading}
          >
            Cancel Edit
          </button>
        )}
      </form>

      <AdminProductList onEdit={handleEdit} />
    </div>
  );
}

export default AdminProduct;