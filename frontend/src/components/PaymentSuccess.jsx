import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { fetchOrderById, formatINR } from "../services/api";
import "../styles/PaymentResult.css";

function PaymentSuccess() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const orderId = query.get("orderId");
  const reference = query.get("reference");

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) return undefined;

    let isMounted = true;
    const verifyOrderStatus = async () => {
      try {
        const fetchedOrder = await fetchOrderById(orderId);
        if (!isMounted) return;
        if (fetchedOrder.paymentStatus !== "paid") {
          setError("This order has not been verified as paid by the server.");
        } else {
          setOrder(fetchedOrder);
        }
      } catch (err) {
        if (!isMounted) return;
        setError(
          err.response?.data?.message ||
            "Unable to verify payment status with the server."
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    verifyOrderStatus();
    return () => {
      isMounted = false;
    };
  }, [orderId]);

  const effectiveError = !orderId ? "Missing verified order ID." : error;

  if (loading) {
    return (
      <section className="result-section">
        <div className="container">
          <div className="result-card">
            <p className="result-message">Verifying your payment...</p>
          </div>
        </div>
      </section>
    );
  }

  if (effectiveError || !order) {
    return (
      <section className="result-section">
        <div className="container">
          <div className="result-card">
            <div className="result-icon is-failed" aria-hidden="true">
              !
            </div>
            <span className="result-badge is-failed">Unverified</span>
            <h1 className="result-title">Payment Not Confirmed</h1>
            <p className="result-message">
              {effectiveError ||
                "We could not confirm a verified payment for this order."}
            </p>
            <div className="result-actions">
              <Link to="/" className="btn btn-primary">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="result-section">
      <div className="container">
        <div className="result-card">
          <div className="result-icon is-success" aria-hidden="true">
            ✓
          </div>
          <span className="result-badge is-success">Payment Successful</span>
          <h1 className="result-title">Thank you for your order!</h1>
          <p className="result-message">
            Your payment has been verified on our server and your order is
            confirmed.
          </p>

          <dl className="result-details">
            <div className="detail-row">
              <dt>Payment Status</dt>
              <dd className="status-paid">Paid</dd>
            </div>
            <div className="detail-row">
              <dt>Order ID</dt>
              <dd className="mono">{order.razorpayOrderId || order._id}</dd>
            </div>
            {(order.razorpayPaymentId || reference) && (
              <div className="detail-row">
                <dt>Payment ID</dt>
                <dd className="mono">{order.razorpayPaymentId || reference}</dd>
              </div>
            )}
            <div className="detail-row">
              <dt>Amount Paid</dt>
              <dd className="amount-paid">{formatINR(order.totalAmount)}</dd>
            </div>
            {order.shippingAddress?.addressLine && (
              <div className="detail-row">
                <dt>Delivery Address</dt>
                <dd>
                  {order.shippingAddress.addressLine},{" "}
                  {order.shippingAddress.city} {order.shippingAddress.pincode}
                </dd>
              </div>
            )}
          </dl>

          {order.products?.length > 0 && (
            <div className="result-items">
              <h2>Items Ordered</h2>
              <ul>
                {order.products.map((item) => (
                  <li key={item.productId}>
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span>{formatINR(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="result-actions no-print">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => window.print()}
            >
              Print / Save Receipt
            </button>
            {isAuthenticated && (
              <Link to="/my-orders" className="btn btn-outline">
                View My Orders
              </Link>
            )}
            <Link to="/" className="btn btn-primary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PaymentSuccess;
