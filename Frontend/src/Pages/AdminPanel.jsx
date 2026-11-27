
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "./AdminPanel.css";

const AdminPanel = () => {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState({
    stats: {
      totalUsers: 0,
      totalProducts: 0,
      totalOrders: 0,
      totalRevenue: 0,
    },
    monthlySales: [],
    recentOrders: [],
  });

  const [loading, setLoading] = useState(true);

  // Fetch Dashboard Data
  const fetchDashboard = async () => {
    try {
      const response = await api.get("/admin/dashboard");

      setDashboard(response.data);

    } catch (error) {
      console.log("Dashboard Error:", error);

      toast.error(
        error.response?.data?.message ||
        "Failed to load dashboard"
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("currentUser");
    localStorage.removeItem("isLogin");

    navigate("/login", { replace: true });
  };

  const { stats, monthlySales, recentOrders } = dashboard;

  const maxSales = Math.max(
    ...monthlySales.map((item) => item.totalSales),
    1
  );

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  return (
    <div className="admin-dashboard">

      <ToastContainer position="top-right" />

      {/* Header */}
      <header className="admin-header">

        <div>
          <h1>QuickMart Admin</h1>
          <p>Admin Dashboard Overview</p>
        </div>

        <button
          className="admin-logout"
          onClick={handleLogout}
        >
          Logout
        </button>

      </header>

      {/* Navigation */}
      <nav className="admin-navigation">

        <button
          className="active"
          onClick={() => navigate("/admin")}
        >
          Dashboard
        </button>

        <button
          onClick={() => navigate("/admin/product")}
        >
          Manage Products
        </button>

        <button
          onClick={() => navigate("/admin/orders")}
        >
          Manage Orders
        </button>

      </nav>

      <main className="admin-content">

        <h2>Dashboard Overview</h2>

        {loading ? (
          <h3 className="dashboard-loading">
            Loading Dashboard...
          </h3>
        ) : (
          <>

            {/* Statistics */}
            <div className="dashboard-stats">

              <div className="dashboard-stat-card">
                <span className="stat-icon">👥</span>
                <p>Total Users</p>
                <h2>{stats.totalUsers}</h2>
              </div>

              <div className="dashboard-stat-card">
                <span className="stat-icon">📦</span>
                <p>Total Products</p>
                <h2>{stats.totalProducts}</h2>
              </div>

              <div className="dashboard-stat-card">
                <span className="stat-icon">🛒</span>
                <p>Total Orders</p>
                <h2>{stats.totalOrders}</h2>
              </div>

              <div className="dashboard-stat-card revenue-card">
                <span className="stat-icon">💰</span>
                <p>Total Revenue</p>
                <h2>{formatPrice(stats.totalRevenue)}</h2>
              </div>

            </div>

            {/* Monthly Sales Chart */}
            <section className="dashboard-section">

              <h2>Monthly Sales</h2>

              <p className="section-description">
                Sales overview for the last 6 months
              </p>

              <div className="sales-chart">

                {monthlySales.map((item, index) => {

                  const barHeight =
                    item.totalSales > 0
                      ? Math.max(
                          (item.totalSales / maxSales) * 100,
                          5
                        )
                      : 0;

                  return (
                    <div
                      className="sales-bar-item"
                      key={index}
                    >

                      <strong>
                        {formatPrice(item.totalSales)}
                      </strong>

                      <div className="sales-bar-container">

                        <div
                          className="sales-bar"
                          style={{
                            height: `${barHeight}%`,
                          }}
                        />

                      </div>

                      <span>{item.month}</span>

                    </div>
                  );
                })}

              </div>

            </section>

            {/* Recent Orders */}
            <section className="dashboard-section">

              <div className="recent-orders-header">

                <h2>Recent Orders</h2>

                <button
                  onClick={() => navigate("/admin/orders")}
                >
                  View All
                </button>

              </div>

              {recentOrders.length === 0 ? (
                <p className="empty-orders">
                  No orders available.
                </p>
              ) : (

                <div className="recent-orders-table">

                  <table>

                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>

                      {recentOrders.map((order) => (

                        <tr key={order._id}>

                          <td>
                            #{order._id.slice(-8)}
                          </td>

                          <td>
                            {order.shippingAddress?.name || "Customer"}
                          </td>

                          <td>
                            {new Date(
                              order.createdAt
                            ).toLocaleDateString("en-IN")}
                          </td>

                          <td>
                            {formatPrice(order.totalAmount)}
                          </td>

                          <td>
                            <span
                              className={`order-status-badge ${order.status.toLowerCase()}`}
                            >
                              {order.status}
                            </span>
                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              )}

            </section>

          </>
        )}

      </main>

    </div>
  );
};

export default AdminPanel;
