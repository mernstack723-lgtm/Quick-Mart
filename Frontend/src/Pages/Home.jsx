
import React, {
  useState,
  useEffect,
  useContext,
} from "react";

import {
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useDispatch, useSelector } from "react-redux";

import api from "../api";

import Header from "../Compondents/Header.jsx";

import { CartContext } from "../Context/CartContext";

import {
  login,
  logout,
} from "../Redux/Features/Auth/authSlice";

import {
  getProducts,
} from "../Redux/Features/Product/productSlice";

import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "./Home.css";

const Home = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const [profileLoading, setProfileLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  // Search and Category from URL
  const searchParams = new URLSearchParams(location.search);

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";

  // Wishlist
  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // Redux Auth
  const { user: reduxUser } = useSelector(
    (state) => state.auth
  );

  // Redux Products
  const {
    products,
    loading,
    error,
    totalPages,
    totalProducts,
  } = useSelector((state) => state.product);

  // Cart Context
  const {
    cart,
    addToCart,
    clearCart,
  } = useContext(CartContext);

  // User
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("currentUser"));
    } catch {
      return null;
    }
  });

  // Reset page when search/category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, category]);

  // Get User Profile
  useEffect(() => {
    const getUserProfile = async () => {
      try {
        const accessToken = localStorage.getItem("accessToken");

        if (!accessToken) {
          navigate("/login", { replace: true });
          return;
        }

        const response = await api.get("/users/profile");

        const profileUser =
          response.data.user || response.data;

        setUser(profileUser);

        dispatch(
          login({
            user: profileUser,
            token: accessToken,
          })
        );

        localStorage.setItem(
          "currentUser",
          JSON.stringify(profileUser)
        );

      } catch (error) {
        console.log("Profile Error:", error);

        if (error.response?.status === 401) {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("isLogin");
          localStorage.removeItem("currentUser");

          dispatch(logout());
          clearCart();

          navigate("/login", { replace: true });
        }
      } finally {
        setProfileLoading(false);
      }
    };

    getUserProfile();
  }, [dispatch, navigate, clearCart]);

  // Get Products
  useEffect(() => {
    dispatch(
      getProducts({
        page: currentPage,
        search,
        category,
      })
    );
  }, [dispatch, currentPage, search, category]);

  // Get Wishlist
  useEffect(() => {
    const getWishlist = async () => {
      try {
        const token = localStorage.getItem("accessToken");

        if (!token) return;

        setWishlistLoading(true);

        const response = await api.get("/users/wishlist");

        setWishlist(
          (response.data.wishlist || []).map(
            (product) => product._id
          )
        );

      } catch (error) {
        console.log("Wishlist Error:", error);
      } finally {
        setWishlistLoading(false);
      }
    };

    getWishlist();
  }, []);

  // Toggle Wishlist
  const handleWishlist = async (productId) => {
    try {
      if (wishlist.includes(productId)) {
        await api.delete(`/users/wishlist/${productId}`);

        setWishlist((prev) =>
          prev.filter((id) => id !== productId)
        );

        toast.success("Removed from Wishlist ❤️");

      } else {
        await api.post(`/users/wishlist/${productId}`);

        setWishlist((prev) => [...prev, productId]);

        toast.success("Added to Wishlist ❤️");
      }

    } catch (error) {
      console.log("Wishlist Error:", error);

      if (error.response?.status === 401) {
        toast.error("Please login again");
        navigate("/login");
      } else {
        toast.error(
          error.response?.data?.message ||
          "Wishlist operation failed"
        );
      }
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      await api.post("/users/logout");
    } catch (error) {
      console.log("Logout Error:", error);
    }

    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("isLogin");
    localStorage.removeItem("currentUser");

    dispatch(logout());
    clearCart();

    toast.success("Logged out successfully!");

    navigate("/login", { replace: true });
  };

  // Add to Cart
  const handleAddToCart = (product) => {
    addToCart(product);
    toast.success(`${product.name} added to cart`);
  };

  // Cart Count
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Shop Now
  const handleShopNow = () => {
    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  // Category Image Click
  const handleCategoryClick = (selectedCategory) => {
    navigate(
      `/home?category=${encodeURIComponent(selectedCategory)}`
    );
  };

  // Loading
  if (profileLoading) {
    return <h2>Loading QuickMart...</h2>;
  }

  return (
    <div className="home">

      <Header />

      <ToastContainer position="top-right" />

      {/* HERO SECTION */}
      <section className="hero-section">

        <div className="hero-content">

          <span className="welcome-tag">
            WELCOME TO QUICKMART
          </span>

          <h1>
            Hello, {user?.name || reduxUser?.name || "Shopper"}!
            <br />
            Shop Smart. Live Better.
          </h1>

          <p>
            Discover amazing products, exciting deals and
            everything you need in one place.
          </p>

          <button
            className="shop-now-btn"
            onClick={handleShopNow}
          >
            Shop Now
          </button>

          <p style={{ marginTop: "15px" }}>
            Cart Items: {cartCount}
          </p>

        </div>

      </section>

      {/* SEARCH INFO */}
      {(search || category) && (
        <div className="search-info">

          <h3>Search Results</h3>

          {search && <p>Search: {search}</p>}

          {category && <p>Category: {category}</p>}

          <p>Products Found: {totalProducts}</p>

          <button
            onClick={() => navigate("/home")}
            style={{
              marginTop: "10px",
              padding: "8px 16px",
              background: "#ff6b00",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Clear Filters
          </button>

        </div>
      )}

      {/* DEALS SECTION */}
      {!search && !category && (
        <section className="deals-section">

          <div className="section-heading">

            <div>
              <span className="section-label">
                SPECIAL OFFERS
              </span>

              <h2>Today's Best Deals</h2>
            </div>

            <button
              className="view-all-btn"
              onClick={handleShopNow}
            >
              View All →
            </button>

          </div>

          {/* CATEGORY CARDS */}
          <div className="deals-container">

            {/* ELECTRONICS */}
            <div className="deal-card">

              <div
                className="deal-image"
                onClick={() => handleCategoryClick("Electronics")}
              >
                <img
                  src="https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&auto=format&fit=crop&q=80"
                  alt="Electronics"
                />

                <span className="deal-badge">
                  HOT DEAL
                </span>
              </div>

              <div className="deal-content">
                <h3>Electronics</h3>
                <p>Explore latest electronic products.</p>
                <span className="deal-link">
                  Shop Now →
                </span>
              </div>

            </div>

            {/* FASHION */}
            <div className="deal-card">

              <div
                className="deal-image"
                onClick={() => handleCategoryClick("Fashion")}
              >
                <img
                  src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&auto=format&fit=crop&q=80"
                  alt="Fashion"
                />
              </div>

              <div className="deal-content">
                <h3>Fashion</h3>
                <p>Upgrade your style with latest fashion.</p>
                <span className="deal-link">
                  Shop Now →
                </span>
              </div>

            </div>

            {/* GROCERIES */}
            <div className="deal-card">

              <div
                className="deal-image"
                onClick={() => handleCategoryClick("Groceries")}
              >
                <img
                  src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=80"
                  alt="Groceries"
                />
              </div>

              <div className="deal-content">
                <h3>Groceries</h3>
                <p>Fresh products for your daily needs.</p>
                <span className="deal-link">
                  Shop Now  →
                </span>
              </div>

            </div>

            {/* HOME ESSENTIALS */}
            <div className="deal-card">

              <div
                className="deal-image"
                onClick={() => handleCategoryClick("Home Essentials")}
              >
                <img
                  src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&auto=format&fit=crop&q=80"
                  alt="Home Essentials"
                />
              </div>

              <div className="deal-content">
                <h3>Home Essentials</h3>
                <p>Make your home beautiful and comfortable.</p>
                <span className="deal-link">
                  Shop Now  →
                </span>
              </div>

            </div>

          </div>

        </section>
      )}

      {/* PRODUCTS SECTION */}
      <section className="home-products" id="products">

        <div className="section-heading">

          <div>
            <span className="section-label">
              EXPLORE PRODUCTS
            </span>

            <h2>
              {search || category
                ? "Matching Products"
                : "Our Products"}
            </h2>
          </div>

          <span>
            {totalProducts || 0} Products
          </span>

        </div>

        {/* Loading */}
        {loading && <h3>Loading Products...</h3>}

        {/* Error */}
        {error && (
          <p className="product-error">
            {error}
          </p>
        )}

        {/* Empty */}
        {!loading && products.length === 0 && (
          <h3>No Products Found</h3>
        )}

        {/* Product Grid */}
        <div className="home-product-grid">

          {products.map((product) => (

            <div
              className="home-product-card"
              key={product._id}
            >

              <div className="home-product-image">

                <img
                  src={
                    product.image?.startsWith("http")
                      ? product.image
                      : `http://localhost:3000${product.image}`
                  }
                  alt={product.name}
                />

                <button
                  className={`wishlist-btn ${
                    wishlist.includes(product._id)
                      ? "wishlisted"
                      : ""
                  }`}
                  onClick={() =>
                    handleWishlist(product._id)
                  }
                  disabled={wishlistLoading}
                  title="Add to Wishlist"
                >
                  {wishlist.includes(product._id)
                    ? "❤️"
                    : "🤍"}
                </button>

              </div>

              <div className="home-product-info">

                <h3>{product.name}</h3>

                <p>{product.description}</p>

                <p>Category: {product.category}</p>

                <p>
                  Stock: {product.stock}
                </p>

                <p className="product-price">
                  ₹{product.price}
                </p>

                <button
                  onClick={() =>
                    handleAddToCart(product)
                  }
                  disabled={product.stock <= 0}
                >
                  {product.stock <= 0
                    ? "Out of Stock"
                    : "Add to Cart"}
                </button>

              </div>

            </div>

          ))}

        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (

          <div className="pagination">

            <button
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((prev) => prev - 1)
              }
            >
              Previous
            </button>

            <span>
              Page {currentPage} of {totalPages}
            </span>

            <button
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((prev) => prev + 1)
              }
            >
              Next
            </button>

          </div>

        )}

      </section>

      {/* FOOTER */}
      <footer
        style={{
          padding: "25px",
          textAlign: "center",
          background: "#222",
          color: "white",
        }}
      >
        <p>© 2026 QuickMart. All Rights Reserved.</p>

        <button
          className="logout-btn"
          onClick={handleLogout}
          style={{ marginTop: "12px" }}
        >
          Logout
        </button>
      </footer>

    </div>
  );
};

export default Home;
