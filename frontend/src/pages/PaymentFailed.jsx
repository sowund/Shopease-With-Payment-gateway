import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { fetchOrderById, formatINR } from "../services/api";
import "../styles/PaymentResult.css";

function PaymentFailed() {
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const orderId = query.get("orderId");
  const paymentId = query.get("paymentId");
  const reason =
    query.get("reason") ||
    "The payment could not be completed or verified. No amount was captured.";

  const [order, setOrder] = useState(null);

  useEffect(() => {
    if (!orderId) return undefined;
    let isMounted = true;
    fetchOrderById(orderId)
      .then((data) => {
        if (isMounted) setOrder(data);
      })
      .catch(() => {
        // Order lookup is optional on failure screen
      });
    return () => {
      isMounted = false;
    };
  }, [orderId]);

  return (
    <section className="result-section">
      <div className="container">
        <div className="result-card">
          <div className="result-icon is-failed" aria-hidden="true">
            ✕
          </div>
          <span className="result-badge is-failed">Payment Failed</span>
          <h1 className="result-title">Transaction Unsuccessful</h1>
          <p className="result-message">{reason}</p>

          <dl className="result-details">
            <div className="detail-row">
              <dt>Payment Status</dt>
              <dd className="status-failed">
                {order?.paymentStatus === "failed" ? "Failed" : "Not Paid"}
              </dd>
            </div>
            {(order?.razorpayOrderId || orderId) && (
              <div className="detail-row">
                <dt>Order ID</dt>
                <dd className="mono">{order?.razorpayOrderId || orderId}</dd>
              </div>
            )}
            {(order?.razorpayPaymentId || paymentId) && (
              <div className="detail-row">
                <dt>Payment ID</dt>
                <dd className="mono">
                  {order?.razorpayPaymentId || paymentId}
                </dd>
              </div>
            )}
            {order?.totalAmount != null && (
              <div className="detail-row">
                <dt>Order Amount</dt>
                <dd>{formatINR(order.totalAmount)}</dd>
              </div>
            )}
          </dl>

          <div className="result-actions">
            <Link to="/checkout" className="btn btn-primary">
              Try Again
            </Link>
            <Link to="/" className="btn btn-outline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PaymentFailed;
