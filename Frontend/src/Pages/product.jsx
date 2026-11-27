import React from "react";
import { useDispatch } from "react-redux";
import { addToCart } from "../Redux/Features/Product/productSlice";

function Product({ product }) {
  const dispatch = useDispatch();

  return (
    <div className="product-card">
       <img
        src={`http://localhost:3000${product.image}`}
        alt={product.name}
      />
      <h3>{product.name}</h3>

      <p>₹{product.price}</p>

       <p>{product.category}</p>

      <button
        onClick={() => dispatch(addToCart(product))}
      >
        Add to Cart
      </button>

    </div>
  );
}

export default Product;