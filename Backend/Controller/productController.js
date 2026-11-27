
import Product from "../Models/product.js";

// GET ALL PRODUCTS WITH PAGINATION, SEARCH & CATEGORY FILTER
export const getProducts = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 8));

    const search = req.query.search || "";
    const category = req.query.category || "";

    const skip = (page - 1) * limit;

    // Build MongoDB filter
    const filter = {};

    // Search product name and description
    if (search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { description: { $regex: search.trim(), $options: "i" } },
      ];
    }

    // Filter by category
    if (category.trim() && category !== "All") {
      filter.category = {
        $regex: `^${category.trim()}$`,
        $options: "i",
      };
    }

    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalProducts = await Product.countDocuments(filter);

    const totalPages = Math.ceil(totalProducts / limit);

    return res.status(200).json({
      success: true,
      products,
      currentPage: page,
      totalPages,
      totalProducts,
    });

  } catch (error) {
    console.log("Get Products Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE PRODUCT
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ADD PRODUCT
export const addProduct = async (req, res) => {
  try {
    const {
      name,
      price,
      description,
      category,
      stock,
    } = req.body;

    if (
      !name ||
      !price ||
      !description ||
      !category ||
      !req.file
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields and product image are required",
      });
    }

    const product = await Product.create({
      name,
      price: Number(price),
      description,
      image: `/uploads/${req.file.filename}`,
      category,
      stock: Number(stock),
    });

    return res.status(201).json({
      success: true,
      message: "Product added successfully",
      product,
    });

  } catch (error) {
    console.log("Add Product Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
  try {
    const { name, price, description, category, stock } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (
      !name?.trim() ||
      price === undefined ||
      price === "" ||
      !description?.trim() ||
      !category ||
      stock === undefined ||
      stock === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    if (
      Number(price) <= 0 ||
      Number(stock) < 0 ||
      !Number.isFinite(Number(price)) ||
      !Number.isFinite(Number(stock))
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter valid price and stock",
      });
    }

    product.name = name.trim();
    product.price = Number(price);
    product.description = description.trim();
    product.category = category;
    product.stock = Number(stock);

    if (req.file) {
      product.image = `/uploads/${req.file.filename}`;
    }

    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });

  } catch (error) {
    console.log("Update Product Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE PRODUCT
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export default Product;
