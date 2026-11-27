
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// GET PRODUCTS WITH PAGINATION, SEARCH & CATEGORY
export const getProducts = createAsyncThunk(
  "product/getProducts",
  async (
    {
      page = 1,
      search = "",
      category = "",
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.get(
        `http://localhost:3000/product?page=${page}&limit=8&search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}`
      );

      console.log("Products:", response.data);

      return response.data;

    } catch (error) {
      console.log(
        "Product Error:",
        error.response?.data || error.message
      );

      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to fetch products"
      );
    }
  }
);

const productSlice = createSlice({
  name: "product",

  initialState: {
    products: [],
    loading: false,
    error: null,

    // Pagination
    currentPage: 1,
    totalPages: 1,
    totalProducts: 0,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder

      // PENDING
      .addCase(getProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      // SUCCESS
      .addCase(getProducts.fulfilled, (state, action) => {
        state.loading = false;

        state.products =
          action.payload.products || [];

        state.currentPage =
          action.payload.currentPage || 1;

        state.totalPages =
          action.payload.totalPages || 1;

        state.totalProducts =
          action.payload.totalProducts || 0;
      })

      // ERROR
      .addCase(getProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default productSlice.reducer;
