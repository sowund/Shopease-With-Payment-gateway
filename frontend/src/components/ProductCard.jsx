import { useState } from "react";
import { useCart } from "../context/useCart";
import { formatINR } from "../services/api";

function ProductCard({ product }) {
  const { cartItems, addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const productId = product._id || product.id;
  const cartEntry = cartItems.find((item) => item.productId === productId);
  const stockCount = product.stock ?? 25;
  const isOutOfStock = stockCount <= 0;
  const reachedStockLimit = cartEntry && cartEntry.quantity >= stockCount;

  const handleAdd = () => {
    if (isOutOfStock || reachedStockLimit) return;
    addToCart(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img
          src={product.image}
          alt={product.name}
          className="product-image"
          loading="lazy"
        />
        {product.category && (
          <span className="product-category">{product.category}</span>
        )}
        {isOutOfStock ? (
          <span className="product-stock-tag out">Out of stock</span>
        ) : (
          stockCount <= 5 && (
            <span className="product-stock-tag low">Only {stockCount} left</span>
          )
        )}
      </div>

      <div className="product-body">
        <h3 className="product-title">{product.name}</h3>
        <p className="product-description">{product.description}</p>

        <div className="product-footer">
          <div className="product-price-wrap">
            <span className="product-price">{formatINR(product.price)}</span>
            {cartEntry && (
              <span className="in-cart-tag">{cartEntry.quantity} in cart</span>
            )}
          </div>

          <button
            type="button"
            className={`btn btn-primary add-cart-btn ${
              justAdded ? "is-added" : ""
            }`}
            onClick={handleAdd}
            disabled={isOutOfStock || reachedStockLimit}
          >
            {isOutOfStock
              ? "Sold Out"
              : reachedStockLimit
              ? "Max Stock"
              : justAdded
              ? "Added ✓"
              : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
