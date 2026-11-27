
import User from "../Models/User.js";
import Product from "../Models/product.js";
import Order from "../Models/order.js";

export const getAdminDashboard = async (req, res) => {
  try {
    // Last 6 months start date
    const startDate = new Date();
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);
    startDate.setMonth(startDate.getMonth() - 5);

    // Get dashboard data
    const [
      totalUsers,
      totalProducts,
      totalOrders,
      revenueResult,
      monthlyData,
      recentOrders,
    ] = await Promise.all([

      // Total normal users (exclude admins)
      User.countDocuments({ role: "user" }),

      // Total products
      Product.countDocuments(),

      // Total orders
      Order.countDocuments(),

      // Revenue excluding cancelled orders
      Order.aggregate([
        {
          $match: {
            status: { $ne: "Cancelled" },
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$totalAmount" },
          },
        },
      ]),

      // Monthly sales for last 6 months
      Order.aggregate([
        {
          $match: {
            status: { $ne: "Cancelled" },
            createdAt: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            totalSales: { $sum: "$totalAmount" },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
      ]),

      // Latest 5 orders
      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("shippingAddress totalAmount status createdAt")
        .populate("user", "email"),
    ]);

    // Format monthly sales
    const monthlySales = [];

    for (let i = 0; i < 6; i++) {
      const date = new Date(startDate);
      date.setMonth(startDate.getMonth() + i);

      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      const found = monthlyData.find(
        (item) =>
          item._id.year === year &&
          item._id.month === month
      );

      monthlySales.push({
        month: date.toLocaleString("en-IN", {
          month: "short",
        }),
        totalSales: found ? found.totalSales : 0,
      });
    }

    const totalRevenue =
      revenueResult.length > 0
        ? revenueResult[0].totalRevenue
        : 0;

    return res.status(200).json({
      success: true,

      stats: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue,
      },

      monthlySales,
      recentOrders,
    });

  } catch (error) {
    console.log("Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard",
      error: error.message,
    });
  }
};
