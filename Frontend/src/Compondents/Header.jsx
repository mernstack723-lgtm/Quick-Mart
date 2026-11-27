import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import { CartContext } from "../Context/CartContext";
import { logout } from "../Redux/Features/Auth/authSlice";

import "./Header.css";

const Header = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { cart, clearCart } = useContext(CartContext);

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");

    const cartCount = cart.reduce(
        (total, item) => total + item.quantity, 0
    );

    const currentUser = (() => {
        try {
            return JSON.parse(localStorage.getItem("currentUser"));
        } catch {
            return null;
        }
    })();

    const handleSearch = () => {
        const params = new URLSearchParams();

        if (search.trim()) {
            params.set("search", search.trim());
        }

        if (category !== "All") {
            params.set("category", category);
        }

        navigate(`/home?${params.toString()}`);
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") handleSearch();
    };

    const handleLogout = () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("isLogin");
        localStorage.removeItem("currentUser");

        dispatch(logout());
        clearCart();

        navigate("/login", { replace: true });
    };

    return (
        <header className="header">

            {/* LOGO */}
            <div className="logo" onClick={() => navigate("/home")}>
                <span className="logo-icon">🛍️</span>
                <span className="logo-text">
                    Quick<span>Mart</span>
                </span>
            </div>

            {/* LOCATION */}
            <div className="location">
                <small>Delivering to</small>
                <strong>📍 Chennai 600008</strong>
            </div>

            {/* SEARCH */}
            <div className="search-box">
                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                >
                    <option value="All">All</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Groceries">Groceries</option>
                    <option value="Home Essentials">Home Essentials</option>
                    <option value="Beauty">Beauty</option>
                    <option value="Sports">Sports</option>
                </select>

                <input
                    type="text"
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={handleKeyDown}
                />

                <button onClick={handleSearch}>🔍</button>
            </div>

            {/* ACCOUNT */}
            <div className="header-item account">
                <small>Hello, {currentUser?.email || "User"}</small>
                <strong>Account & Lists</strong>
            </div>

            {/* ORDERS */}
            <Link to="/my-orders" className="header-item orders">
                <small>View</small>
                <strong>Returns & Orders</strong>
            </Link>

            {/* WISHLIST */}
            <Link to="/wishlist" className="header-item wishlist-link">
                <strong>❤️ Wishlist</strong>
            </Link>

            {/* CART */}
            <div className="cart" onClick={() => navigate("/cart")}>
                <div className="cart-icon">
                    🛒
                    {cartCount > 0 && (
                        <span className="cart-count">{cartCount}</span>
                    )}
                </div>
                <strong>Cart</strong>
            </div>
            <Link to="/profile" className="header-item">
                <small>Hello, {currentUser?.name || "User"}</small>
                <strong>My Profile</strong>
            </Link>

            {/* LOGOUT */}
            <button className="logout" onClick={handleLogout}>
                Logout
            </button>

        </header>
    );
};

export default Header;