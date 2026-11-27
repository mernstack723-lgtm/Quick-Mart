
import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { CartContext } from "../Context/CartContext";
import "./Cart.css";

function Cart() {
  const navigate = useNavigate();

  const {
    cart,
    increaseQuantity,
    removeQuantity,
    removeFromCart,
    clearCart,
  } = useContext(CartContext);

  // Total Quantity
  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Total Price
  const totalPrice = cart.reduce(
    (total, item) =>
      total + Number(item.price) * item.quantity,
    0
  );

  return (
    <div className="cart-page">
      <h1>Shopping Cart 🛒</h1>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <h2>Your Cart is Empty</h2>
          <p>Add products to your cart.</p>

          <button onClick={() => navigate("/home")}>
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="cart-container">

          <div className="cart-items">
            {cart.map((item) => (
              <div className="cart-item" key={item._id}>

                <div className="cart-product">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                    />
                  )}

                  <div>
                    <h3>{item.name}</h3>
                    <p>₹{item.price}</p>
                  </div>
                </div>

                <div className="quantity">
                  <button
                    onClick={() => removeQuantity(item._id)}
                  >
                    -
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    onClick={() => increaseQuantity(item._id)}
                  >
                    +
                  </button>
                </div>

                <h3>
                  ₹{Number(item.price) * item.quantity}
                </h3>

                <button
                  className="remove-btn"
                  onClick={() => removeFromCart(item._id)}
                >
                  Remove
                </button>

              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>

            <p>
              Total Items:
              <span>{totalItems}</span>
            </p>

            <p>
              Total Price:
              <span>₹{totalPrice}</span>
            </p>

            <button
              className="checkout-btn"
              onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout
            </button>

            <button
              className="clear-btn"
              onClick={clearCart}
            >
              Clear Cart
            </button>
          </div>

        </div>
      )}
    </div>
  );
}

export default Cart;
