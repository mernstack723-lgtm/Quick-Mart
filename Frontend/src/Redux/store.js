import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../Redux/Features/Auth/authSlice";
import cartReducer from "../Redux/Features/Cart/cartSlice";
import productReducer from "../Redux/Features/Product/productSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    product: productReducer,
  },
});