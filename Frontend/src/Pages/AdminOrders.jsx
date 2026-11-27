
import React, { useEffect, useState } from "react";
import api from "../api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./AdminOrders.css";

const statuses = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrder, setUpdatingOrder] = useState(null);

  // FETCH ALL ORDERS
  const fetchOrders = async () => {
    try {
      const response = await api.get("/orders");

      setOrders(response.data.orders || []);
    } catch (error) {
      console.log("Fetch Orders Error:", error);

      toast.error(
        error.response?.data?.message || "Failed to load orders"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // UPDATE ORDER STATUS
  const handleStatusChange = async (orderId, status) => {
    try {
      setUpdatingOrder(orderId);

      const response = await api.patch(
        `/orders/${orderId}/status`,
        { status }
      );

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? { ...order, status: response.data.order?.status || status }
            : order
        )
      );

      toast.success("Order status updated successfully!");
    } catch (error) {
      console.log("Update Status Error:", error);

      toast.error(
        error.response?.data?.message || "Status update failed"
      );
    } finally {
      setUpdatingOrder(null);
    }
  };

  // LOADING
  if (loading) {
    return (
      <div className="admin-orders-page">
        <h2>Loading Orders...</h2>
      </div>
    );
  }

  // ORDER COUNTS
  const pendingCount = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const confirmedCount = orders.filter(
    (order) => order.status === "Confirmed"
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  const cancelledCount = orders.filter(
    (order) => order.status === "Cancelled"
  ).length;

  return (
    <div className="admin-orders-page">

      <ToastContainer position="top-right" autoClose={2000} />

      <h1>Manage Orders</h1>
      <p className="admin-orders-subtitle">
        View and manage all customer orders
      </p>

      {/* SUMMARY */}
      <div className="order-summary">

        <div className="summary-card">
          <h3>{orders.length}</h3>
          <p>Total Orders</p>
        </div>

        <div className="summary-card pending-card">
          <h3>{pendingCount}</h3>
          <p>Pending</p>
        </div>

        <div className="summary-card confirmed-card">
          <h3>{confirmedCount}</h3>
          <p>Confirmed</p>
        </div>

        <div className="summary-card delivered-card">
          <h3>{deliveredCount}</h3>
          <p>Delivered</p>
        </div>

        <div className="summary-card cancelled-card">
          <h3>{cancelledCount}</h3>
          <p>Cancelled</p>
        </div>

      </div>

      {/* ORDERS */}
      {orders.length === 0 ? (
        <div className="no-admin-orders">
          <h2>No Orders Available</h2>
          <p>Customer orders will appear here.</p>
        </div>
      ) : (

        <div className="admin-orders-list">

          {orders.map((order) => (

            <div className="admin-order-card" key={order._id}>

              {/* ORDER HEADER */}
              <div className="admin-order-top">

                <div className="admin-customer-info">

                  <h3>
                    Order #{order._id.slice(-8)}
                  </h3>

                  <p>
                    <strong>Customer:</strong>{" "}
                    {order.shippingAddress?.name}
                  </p>

                  <p>
                    <strong>Email:</strong>{" "}
                    {order.shippingAddress?.email}
                  </p>

                  <p>
                    <strong>Phone:</strong>{" "}
                    {order.shippingAddress?.phone}
                  </p>

                  <p>
                    <strong>Date:</strong>{" "}
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>

                </div>

                {/* STATUS UPDATE */}
                <div className="admin-order-status">

                  <label>Update Order Status</label>

                  <select
                    value={order.status}
                    disabled={updatingOrder === order._id}
                    onChange={(e) =>
                      handleStatusChange(
                        order._id,
                        e.target.value
                      )
                    }
                  >

                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}

                  </select>

                  {updatingOrder === order._id && (
                    <small>Updating...</small>
                  )}

                </div>

              </div>

              <hr />

              {/* PRODUCTS */}
              <div className="admin-order-products">

                <h4>Ordered Products</h4>

                {order.items.map((item, index) => (

                  <div
                    className="admin-order-item"
                    key={item._id || index}
                  >

                    <span>
                      {item.name} × {item.quantity}
                    </span>

                    <strong>
                      ₹{item.price * item.quantity}
                    </strong>

                  </div>

                ))}

              </div>

              <hr />

              {/* ORDER FOOTER */}
              <div className="admin-order-bottom">

                <span>
                  Payment: {order.paymentMethod}
                </span>

                <strong>
                  Total: ₹{order.totalAmount}
                </strong>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
};

export default AdminOrders;
