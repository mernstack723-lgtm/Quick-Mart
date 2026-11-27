
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../api";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { Eye, EyeOff } from "lucide-react";

import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [registerData, setRegisterData] = useState({
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setRegisterData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // Handle Register
  const handleRegister = async (e) => {
    e.preventDefault();

    const { email, phone, password, confirmPassword } = registerData;

    if (!email.trim()) {
      setError("Email is required");
      return;
    }

    if (!phone.trim()) {
      setError("Phone number is required");
      return;
    }

    if (!/^\d{10}$/.test(phone)) {
      setError("Phone number must be 10 digits");
      return;
    }

    if (!password) {
      setError("Password is required");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters");
      return;
    }

    if (!confirmPassword) {
      setError("Confirm password is required");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    // Public registration always creates a normal user
    const newUser = {
      email: email.trim(),
      phone: phone.trim(),
      password,
      role: "user",
    };

    try {
      setLoading(true);
      setError("");

      // Correct API URL
      const response = await api.post(
        "/users/register",
        newUser
      );

      toast.success(
        response.data.message || "Registration successful!"
      );

      setRegisterData({
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
      });

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (err) {
      console.log(
        "Register Error:",
        err.response?.data || err.message
      );

      const message =
        err.response?.data?.message ||
        (err.code === "ERR_NETWORK"
          ? "Backend server is not running. Check port 3000."
          : "Registration failed");

      setError(message);
      toast.error(message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">

      <form
        className="register-form"
        onSubmit={handleRegister}
      >

        <h1>Create Account</h1>

        {/* Email */}
        <label>Email</label>

        <input
          type="email"
          name="email"
          value={registerData.email}
          onChange={handleChange}
          placeholder="Enter your email"
          autoComplete="email"
        />

        {/* Phone */}
        <label>Phone Number</label>

        <input
          type="tel"
          name="phone"
          value={registerData.phone}
          onChange={handleChange}
          placeholder="Enter 10 digit phone number"
          maxLength={10}
          autoComplete="tel"
        />

        {/* Password */}
        <label>Password</label>

        <div className="password-wrapper">

          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={registerData.password}
            onChange={handleChange}
            placeholder="Enter password"
            autoComplete="new-password"
          />

          <button
            type="button"
            className="eye-icon"
            onClick={() => setShowPassword((prev) => !prev)}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>

        </div>

        {/* Confirm Password */}
        <label>Confirm Password</label>

        <div className="password-wrapper">

          <input
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            value={registerData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm password"
            autoComplete="new-password"
          />

          <button
            type="button"
            className="eye-icon"
            onClick={() =>
              setShowConfirmPassword((prev) => !prev)
            }
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>

        </div>

        {/* Error */}
        {error && (
          <p className="register-error">
            {error}
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
        >
          {loading ? "Registering..." : "Register"}
        </button>

        {/* Login */}
        <p className="login-link">
          Already have an account?{" "}
          <span onClick={() => navigate("/login")}>
            Login
          </span>
        </p>

      </form>

      <ToastContainer
        position="top-right"
        autoClose={1500}
      />

    </div>
  );
}

export default Register;
