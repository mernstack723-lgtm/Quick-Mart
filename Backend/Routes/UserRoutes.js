
import express from "express";

import {
  registerUser,
  loginUser,
  dashboard,
  refreshAccessToken,
  logoutUser,
  getProfile,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  changePassword,
  updateProfile,
} from "../Controller/userController.js";

import authMiddleware from "../Middleware/authMiddleware.js";

const userRouter = express.Router();

// Register
userRouter.post("/register", registerUser);

// Login
userRouter.post("/login", loginUser);

// Refresh Token
userRouter.post("/refresh-token", refreshAccessToken);

// Logout
userRouter.post("/logout", logoutUser);

// Dashboard
userRouter.get("/dashboard", authMiddleware, dashboard);

// User Profile
userRouter.get("/profile", authMiddleware, getProfile);

// Wishlist
userRouter.get("/wishlist", authMiddleware, getWishlist);
userRouter.post("/wishlist/:productId", authMiddleware, addToWishlist);
userRouter.delete("/wishlist/:productId", authMiddleware, removeFromWishlist);


// Update Profile
userRouter.put("/profile", authMiddleware, updateProfile);

// Change Password
userRouter.put("/change-password", authMiddleware, changePassword);
// Default Export
export default userRouter;
