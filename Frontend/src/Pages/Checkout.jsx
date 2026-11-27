
import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";

import { CartContext } from "../Context/CartContext";
import api from "../api";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "./Checkout.css";

const Checkout = () => {
  const navigate = useNavigate();

  const { cart, clearCart } = useContext(CartContext);

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
    payment: "Cash on Delivery",
  });

  const [errors, setErrors] = useState({});

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Calculate Total
  const totalAmount = cart.reduce(
    (total, item) =>
      total + Number(item.price) * item.quantity,
    0
  );

  // Place Order
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      toast.error("Your cart is empty!");
      return;
    }

    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    }

    if (!/^[0-9]{10}$/.test(formData.phone)) {
      newErrors.phone = "Enter a valid 10 digit phone number";
    }

    if (!formData.address.trim()) {
      newErrors.address = "Address is required";
    }

    if (!formData.city) {
      newErrors.city = "Please select a city";
    }

    if (!/^[0-9]{6}$/.test(formData.pincode)) {
      newErrors.pincode = "Enter a valid 6 digit pincode";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    try {
      setLoading(true);

      const orderData = {
        items: cart.map((item) => ({
          productId: item._id,
          quantity: item.quantity,
        })),

        shippingAddress: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          pincode: formData.pincode,
        },

        paymentMethod: formData.payment,
      };

      const response = await api.post("/orders", orderData);

      toast.success(
        response.data.message || "Order placed successfully!"
      );

      clearCart();

      setTimeout(() => {
        navigate("/my-orders", { replace: true });
      }, 1500);

    } catch (error) {
      console.log(
        "Order Error:",
        error.response?.data || error.message
      );

      toast.error(
        error.response?.data?.message ||
        "Order placement failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page">

      <h1>Checkout</h1>

      <div className="checkout-container">

        {/* DELIVERY FORM */}
        <form
          className="checkout-form"
          onSubmit={handleSubmit}
        >

          <h2>Delivery Details</h2>

          <label>Full Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter your name"
            value={formData.name}
            onChange={handleChange}
          />
          {errors.name && (
            <p className="checkout-error">{errors.name}</p>
          )}

          <label>Email</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
          />
          {errors.email && (
            <p className="checkout-error">{errors.email}</p>
          )}

          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            placeholder="Enter 10 digit phone number"
            value={formData.phone}
            onChange={handleChange}
            maxLength={10}
          />
          {errors.phone && (
            <p className="checkout-error">{errors.phone}</p>
          )}

          <label>Address</label>
          <textarea
            name="address"
            placeholder="Enter your delivery address"
            value={formData.address}
            onChange={handleChange}
          />
          {errors.address && (
            <p className="checkout-error">{errors.address}</p>
          )}

          <label>City</label>
          <select
            name="city"
            value={formData.city}
            onChange={handleChange}
          >
            <option value="">Select City</option>
            <option value="Chennai">Chennai</option>
            <option value="Madurai">Madurai</option>
            <option value="Coimbatore">Coimbatore</option>
            <option value="Tiruppur">Tiruppur</option>
          </select>
          {errors.city && (
            <p className="checkout-error">{errors.city}</p>
          )}

          <label>Pincode</label>
          <input
            type="text"
            name="pincode"
            placeholder="Enter 6 digit pincode"
            value={formData.pincode}
            onChange={handleChange}
            maxLength={6}
          />
          {errors.pincode && (
            <p className="checkout-error">{errors.pincode}</p>
          )}

          <label>Payment Method</label>
          <select
            name="payment"
            value={formData.payment}
            onChange={handleChange}
          >
            <option value="Cash on Delivery">
              Cash on Delivery
            </option>
            <option value="UPI">UPI</option>
            <option value="Credit Card">Credit Card</option>
            <option value="Debit Card">Debit Card</option>
          </select>

          <button
            type="submit"
            className="place-order-btn"
            disabled={loading}
          >
            {loading ? "Placing Order..." : "Place Order"}
          </button>

        </form>

        {/* ORDER SUMMARY */}
        <div className="checkout-summary">

          <h2>Order Summary</h2>

          {cart.length === 0 ? (
            <p>Your cart is empty</p>
          ) : (
            cart.map((item) => (
              <div
                className="summary-item"
                key={item._id}
              >
                <span>
                  {item.name} × {item.quantity}
                </span>

                <span>
                  ₹{Number(item.price) * item.quantity}
                </span>
              </div>
            ))
          )}

          <hr />

          <h2>Total: ₹{totalAmount}</h2>

        </div>

      </div>

      <ToastContainer
        position="top-right"
        autoClose={1500}
      />

    </div>
  );
};

export default Checkout;
