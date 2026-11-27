
import React, { useEffect, useState } from "react";
import api from "../api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./MyOrders.css";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // FETCH MY ORDERS
  const fetchMyOrders = async () => {
    try {
      const response = await api.get("/orders/my-orders");

      setOrders(
        response.data.orders || response.data
      );
    } catch (error) {
      console.log(
        "My Orders Error:",
        error.response?.data || error.message
      );

      toast.error(
        error.response?.data?.message || "Failed to load orders"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyOrders();
  }, []);

  // CANCEL ORDER
  const handleCancelOrder = async (orderId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmCancel) return;

    try {
      const response = await api.patch(
        `/orders/${orderId}/cancel`
      );

      toast.success(
        response.data.message || "Order cancelled successfully"
      );

      fetchMyOrders();
    } catch (error) {
      console.log(
        "Cancel Order Error:",
        error.response?.data || error.message
      );

      toast.error(
        error.response?.data?.message || "Failed to cancel order"
      );
    }
  };

  // LOADING
  if (loading) {
    return (
      <div className="my-orders">
        <h2>Loading your orders...</h2>
      </div>
    );
  }

  return (
    <div className="my-orders">

      <ToastContainer position="top-right" autoClose={2000} />

      <h1>My Orders</h1>

      {orders.length === 0 ? (
        <div className="no-orders">
          <h2>No Purchase History</h2>
          <p>You have not placed any orders yet.</p>
        </div>
      ) : (
        orders.map((order) => (
          <div className="order-card" key={order._id}>

            {/* ORDER ID */}
            <h3 className="order-id">
              Order ID: {order._id}
            </h3>

            {/* ORDER DATE */}
            <p>
              <strong>Date:</strong>{" "}
              {new Date(order.createdAt).toLocaleDateString()}
            </p>

            {/* PAYMENT */}
            <p>
              <strong>Payment:</strong>{" "}
              {order.paymentMethod}
            </p>

            {/* ORDER STATUS */}
            <p>
              <strong>Status:</strong>{" "}
              <span className={`order-status ${order.status?.toLowerCase()}`}>
                {order.status}
              </span>
            </p>

            {/* PRODUCTS */}
            <div className="order-products">

              <h3>Products</h3>

              {order.items.map((item, index) => (
                <div
                  className="order-product"
                  key={item._id || index}
                >
                  <p>
                    <strong>{item.name}</strong>
                  </p>

                  <p>
                    Price: ₹{item.price}
                  </p>

                  <p>
                    Quantity: {item.quantity}
                  </p>

                  <p>
                    Subtotal: ₹{item.price * item.quantity}
                  </p>
                </div>
              ))}

            </div>

            {/* TOTAL */}
            <h3 className="order-total">
              Total: ₹{order.totalAmount}
            </h3>

            {/* CANCEL BUTTON */}
            {order.status === "Pending" && (
              <button
                className="cancel-order-btn"
                onClick={() => handleCancelOrder(order._id)}
              >
                Cancel Order
              </button>
            )}

            {order.status === "Cancelled" && (
              <p className="cancelled-message">
                This order has been cancelled.
              </p>
            )}

          </div>
        ))
      )}

    </div>
  );
}

export default MyOrders;
