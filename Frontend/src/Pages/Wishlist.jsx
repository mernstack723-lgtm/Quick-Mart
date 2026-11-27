
import React, { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { CartContext } from "../Context/CartContext";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Header from "../Compondents/Header.jsx";
import "./Wishlist.css";

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);

  // Get Wishlist
  const getWishlist = async () => {
    try {
      const response = await api.get("/users/wishlist");
      setWishlist(response.data.wishlist || []);
    } catch (error) {
      console.log("Wishlist Error:", error);
      toast.error(
        error.response?.data?.message || "Unable to load wishlist"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getWishlist();
  }, []);

  // Remove Wishlist
  const handleRemove = async (productId) => {
    try {
      await api.delete(`/users/wishlist/${productId}`);

      setWishlist((prev) =>
        prev.filter((product) => product._id !== productId)
      );

      toast.success("Product removed from wishlist");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Remove failed"
      );
    }
  };

  // Add to Cart
  const handleAddToCart = (product) => {
    addToCart(product);
    toast.success(`${product.name} added to cart`);
  };

  return (
    <div className="wishlist-page">
      <ToastContainer position="top-right" />

      <Header />

      <div className="wishlist-container">

        <h2>My Wishlist ❤️</h2>

        {loading && <h3>Loading wishlist...</h3>}

        {!loading && wishlist.length === 0 && (
          <div className="empty-wishlist">
            <h3>Your Wishlist is Empty ❤️</h3>
            <p>Save your favourite products here.</p>

            <button onClick={() => navigate("/product")}>
              Continue Shopping
            </button>
          </div>
        )}

        {!loading && wishlist.length > 0 && (
          <div className="wishlist-grid">

            {wishlist.map((product) => (
              <div className="wishlist-card" key={product._id}>

                <img
                  src={`http://localhost:3000${product.image}`}
                  alt={product.name}
                />

                <div className="wishlist-info">

                  <h3>{product.name}</h3>

                  <h4>₹{product.price}</h4>

                  <p>{product.description}</p>

                  <button
                    onClick={() => handleAddToCart(product)}
                  >
                    Add to Cart
                  </button>

                  <button
                    className="remove-wishlist-btn"
                    onClick={() => handleRemove(product._id)}
                  >
                    Remove ❤️
                  </button>

                </div>
              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
};

export default Wishlist;
