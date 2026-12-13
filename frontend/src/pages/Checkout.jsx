import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useCart } from "../context/useCart";
import {
  createPaymentOrder,
  fetchRazorpayKey,
  formatINR,
  reportPaymentFailed,
  verifyPayment,
} from "../services/api";
import "../styles/Checkout.css";

function Checkout() {
  const { user } = useAuth();
  const { cartItems, subtotal, total, updateQuantity, removeFromCart, clearCart } =
    useCart();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState(() => user?.name || "");
  const [customerEmail, setCustomerEmail] = useState(() => user?.email || "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleProceedToPay = async (e) => {
    e.preventDefault();
    setError("");

    if (!customerName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!customerEmail.trim() || !customerEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!addressLine.trim() || !city.trim() || !pincode.trim()) {
      setError("Please enter your delivery address, city, and pincode.");
      return;
    }

    if (!window.Razorpay) {
      setError(
        "Razorpay Checkout SDK could not load. Please check your internet connection."
      );
      return;
    }

    setIsProcessing(true);

    try {
      const [key, orderResponse] = await Promise.all([
        fetchRazorpayKey(),
        createPaymentOrder({
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          shippingAddress: {
            addressLine: addressLine.trim(),
            city: city.trim(),
            state: stateName.trim(),
            pincode: pincode.trim(),
          },
          items: cartItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      ]);

      const { order, dbOrderId } = orderResponse;

      const options = {
        key,
        amount: order.amount,
        currency: order.currency,
        name: "ShopEase",
        description: "ShopEase – Modern Lifestyle Store Order",
        order_id: order.id,
        prefill: {
          name: customerName.trim(),
          email: customerEmail.trim(),
          contact: customerPhone.trim() || undefined,
        },
        theme: {
          color: "#0f5257",
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          },
        },
        handler: async (response) => {
          try {
            const verification = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (
              verification.success &&
              verification.order?.paymentStatus === "paid"
            ) {
              clearCart();
              navigate(`/payment-success?orderId=${verification.order._id}`, {
                replace: true,
              });
            } else {
              navigate(
                `/payment-failed?orderId=${dbOrderId}&reason=${encodeURIComponent(
                  "Payment verification failed on server."
                )}`
              );
            }
          } catch (verifyErr) {
            const message =
              verifyErr.response?.data?.message ||
              "Server payment verification failed.";
            navigate(
              `/payment-failed?orderId=${dbOrderId}&reason=${encodeURIComponent(
                message
              )}`
            );
          } finally {
            setIsProcessing(false);
          }
        },
      };

      const rzp = new window.Razorpay(options);

      rzp.on("payment.failed", async (failEvent) => {
        const failPaymentId = failEvent.error?.metadata?.payment_id || "";
        const failReason =
          failEvent.error?.description || "Payment was declined or cancelled.";

        try {
          await reportPaymentFailed({
            razorpay_order_id: order.id,
            razorpay_payment_id: failPaymentId,
          });
        } catch {
          // Best-effort status update; proceed to failure screen
        }

        setIsProcessing(false);
        navigate(
          `/payment-failed?orderId=${dbOrderId}&paymentId=${encodeURIComponent(
            failPaymentId
          )}&reason=${encodeURIComponent(failReason)}`
        );
      });

      rzp.open();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to initiate payment. Please try again."
      );
      setIsProcessing(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <section className="checkout-section">
        <div className="container">
          <div className="checkout-empty-card">
            <h1>Your cart is empty</h1>
            <p>
              Add products from our store before proceeding to checkout.
            </p>
            <Link to="/" className="btn btn-primary">
              Browse Products
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-section">
      <div className="container">
        <div className="checkout-header">
          <Link to="/" className="checkout-back-link">
            ← Back to Store
          </Link>
          <h1 className="checkout-title">Checkout</h1>
          <p className="checkout-subtitle">
            Review your items and enter your delivery & contact details to pay
            securely via Razorpay Test Mode.
          </p>
        </div>

        <div className="checkout-grid">
          <form className="checkout-card" onSubmit={handleProceedToPay} noValidate>
            <h2 className="checkout-card-title">Contact & Delivery Details</h2>

            {error && (
              <div className="checkout-error" role="alert">
                {error}
              </div>
            )}

            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="customerName">Full Name *</label>
                <input
                  id="customerName"
                  type="text"
                  placeholder="e.g. Aarav Sharma"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="customerEmail">Email Address *</label>
                <input
                  id="customerEmail"
                  type="email"
                  placeholder="e.g. aarav@example.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="customerPhone">Phone Number (Optional)</label>
              <input
                id="customerPhone"
                type="tel"
                placeholder="e.g. 9876543210"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="addressLine">Street Address *</label>
              <input
                id="addressLine"
                type="text"
                placeholder="House no., street, area"
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                required
              />
            </div>

            <div className="form-row-3">
              <div className="form-group">
                <label htmlFor="city">City *</label>
                <input
                  id="city"
                  type="text"
                  placeholder="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="stateName">State</label>
                <input
                  id="stateName"
                  type="text"
                  placeholder="State"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="pincode">Pincode *</label>
                <input
                  id="pincode"
                  type="text"
                  placeholder="6-digit pin"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary checkout-pay-btn"
              disabled={isProcessing}
            >
              {isProcessing
                ? "Processing Payment..."
                : `Proceed to Pay ${formatINR(total)}`}
            </button>

            <p className="checkout-security-note">
              Your total is calculated and verified securely on our server
              before payment capture.
            </p>
          </form>

          <aside className="checkout-card checkout-summary">
            <h2 className="checkout-card-title">Order Summary</h2>

            <ul className="summary-items">
              {cartItems.map((item) => (
                <li key={item.productId} className="summary-item">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="summary-item-img"
                  />
                  <div className="summary-item-details">
                    <p className="summary-item-name">{item.name}</p>
                    <p className="summary-item-meta">
                      {formatINR(item.price)} × {item.quantity}
                    </p>
                    <div className="summary-item-actions">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, -1)}
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, 1)}
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="summary-remove"
                        onClick={() => removeFromCart(item.productId)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <span className="summary-item-total">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="summary-totals">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span className="free-tag">Free</span>
              </div>
              <div className="summary-row summary-grand-total">
                <span>Total Amount</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default Checkout;
