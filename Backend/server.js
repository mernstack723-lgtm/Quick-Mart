import "dotenv/config";

import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import connectDb from "./Config/db.js";

import userRouter from "./Routes/UserRoutes.js";
import orderRoutes from "./Routes/orderRoute.js";
import dashboardRoutes from "./Routes/dashboardRoutes.js";
import adminRouter from "./Routes/adminRoutes.js";
import productRouter from "./Routes/productRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// CORS
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// Middleware
app.use(express.json());

// Serve uploaded images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Database
connectDb();

// Routes
app.use("/users", userRouter);
app.use("/admin", adminRouter);
app.use("/product", productRouter);
app.use("/orders", orderRoutes);
app.use("/admin", dashboardRoutes);

// Server
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
