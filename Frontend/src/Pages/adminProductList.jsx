import React, { useEffect, useState } from "react";
import api from "../api";
import { toast } from "react-toastify";
import "./AdminProductList.css";

function AdminProductList({ onEdit }) {
  const [products, setProducts] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const [loading, setLoading] = useState(false);

  const limit = 10;

  // FETCH PRODUCTS
  const fetchProducts = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        `/product?page=${currentPage}&limit=${limit}&search=${search}`
      );
      setProducts(response.data.products || []);
      setCurrentPage(response.data.currentPage);
      setTotalPages(response.data.totalPages);
      setTotalProducts(response.data.totalProducts);
    } catch (error) {
      console.log("Fetch Products Error:", error);

      toast.error(
        error.response?.data?.message || "Failed to fetch products"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [currentPage]);

  // Listen for Add / Update event
  useEffect(() => {
    const refreshProducts = () => {
      fetchProducts();
    };

    window.addEventListener("product-added", refreshProducts);

    return () => {
      window.removeEventListener("product-added", refreshProducts);
    };
  }, [currentPage]);

  // DELETE PRODUCT
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      const response = await api.delete(`/product/${id}`);

      toast.success(
        response.data.message || "Product deleted successfully"
      );

      if (products.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        fetchProducts();
      }
    } catch (error) {
      console.log("Delete Product Error:", error);

      toast.error(
        error.response?.data?.message || "Failed to delete product"
      );
    }
  };

  // PAGE NUMBERS
  const getPageNumbers = () => {
    const pages = [];

    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }

    return pages;
  };

  return (
    <div className="admin-product-list">
      <div className="product-list-header">
        <div>
          <h2>Manage Products</h2>
          <p>Total Products: {totalProducts}</p>
        </div>
      </div>

      {loading ? (
        <h3 className="loading-text">Loading products...</h3>
      ) : products.length === 0 ? (
        <h3 className="empty-text">No Products Found</h3>
      ) : (
        <>
          <div className="product-table-wrapper">
            <table className="product-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <img
                        src={`http://localhost:3000${product.image}`}
                        alt={product.name}
                        className="product-image"
                      />
                    </td>

                    <td>{product.name}</td>

                    <td>₹{product.price}</td>

                    <td>{product.category}</td>

                    <td>{product.stock}</td>

                    <td>
                      <button
                        className="edit-product-btn"
                        onClick={() => onEdit(product)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-product-btn"
                        onClick={() => handleDelete(product._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="pagination">
            <button
              onClick={() => setCurrentPage((prev) => prev - 1)}
              disabled={currentPage === 1 || loading}
            >
              Previous
            </button>

            {getPageNumbers().map((page) => (
              <button
                key={page}
                className={
                  currentPage === page ? "active-page" : ""
                }
                onClick={() => setCurrentPage(page)}
                disabled={loading}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((prev) => prev + 1)}
              disabled={currentPage >= totalPages || loading}
            >
              Next
            </button>
          </div>

          <p className="page-info">
            Page {currentPage} of {totalPages}
          </p>
        </>
      )}
    </div>
  );
}

export default AdminProductList;