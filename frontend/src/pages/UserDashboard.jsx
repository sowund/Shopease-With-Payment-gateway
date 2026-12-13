import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { fetchMyOrders, formatINR } from "../services/api";
import "../styles/Dashboard.css";

function UserDashboard() {
  const { user, isAuthenticated, authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(isAuthenticated);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    let isMounted = true;
    fetchMyOrders()
      .then((data) => {
        if (!isMounted) return;
        setOrders(data || []);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.response?.data?.message || "Unable to load your orders.");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  if (authLoading) {
    return (
      <section className="dashboard-section">
        <div className="container">
          <div className="dashboard-empty">Loading account...</div>
        </div>
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="dashboard-section">
        <div className="container">
          <div className="dashboard-empty">
            <h1>Sign in to view your orders</h1>
            <p className="dashboard-subtitle">
              Track your past purchases, payment IDs, and delivery progress.
            </p>
            <div style={{ marginTop: 20 }}>
              <Link
                to="/login"
                state={{ from: "/my-orders" }}
                className="btn btn-primary"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const paidOrders = orders.filter((o) => o.paymentStatus === "paid");
  const totalSpent = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <section className="dashboard-section">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <span className="dashboard-eyebrow">Customer Dashboard</span>
            <h1 className="dashboard-title">Welcome back, {user?.name}</h1>
            <p className="dashboard-subtitle">{user?.email}</p>
          </div>
          <Link to="/" className="btn btn-outline">
            Continue Shopping
          </Link>
        </div>

        <div className="kpi-grid kpi-grid-3">
          <div className="kpi-card">
            <p className="kpi-label">Total Orders</p>
            <p className="kpi-value">{orders.length}</p>
          </div>
          <div className="kpi-card">
            <p className="kpi-label">Verified Payments</p>
            <p className="kpi-value">{paidOrders.length}</p>
          </div>
          <div className="kpi-card">
            <p className="kpi-label">Total Spent</p>
            <p className="kpi-value">{formatINR(totalSpent)}</p>
          </div>
        </div>

        {loading && <div className="dashboard-empty">Loading orders...</div>}

        {!loading && error && (
          <div className="dashboard-empty" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="dashboard-empty">
            <h2>No orders yet</h2>
            <p className="dashboard-subtitle">
              Your verified purchases will appear here after checkout.
            </p>
            <div style={{ marginTop: 20 }}>
              <Link to="/" className="btn btn-primary">
                Browse Products
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="orders-list">
            {orders.map((order) => (
              <article key={order._id} className="order-card">
                <div className="order-card-top">
                  <div>
                    <p className="order-id">Order: {order.razorpayOrderId}</p>
                    <p className="order-date">
                      Placed on{" "}
                      {new Date(order.createdAt).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                  <div className="badge-group">
                    <span className={`status-pill ${order.paymentStatus}`}>
                      Payment: {order.paymentStatus}
                    </span>
                    {order.paymentStatus === "paid" && (
                      <span
                        className={`status-pill ${order.orderStatus.toLowerCase()}`}
                      >
                        {order.orderStatus}
                      </span>
                    )}
                  </div>
                </div>

                <div className="order-card-body">
                  <div>
                    <ul className="order-items-mini">
                      {order.products.map((item) => (
                        <li key={item.productId}>
                          <span>
                            {item.name} × {item.quantity}
                          </span>
                          <span>{formatINR(item.price * item.quantity)}</span>
                        </li>
                      ))}
                    </ul>
                    {order.shippingAddress?.addressLine && (
                      <p className="order-address">
                        Ship to: {order.shippingAddress.addressLine},{" "}
                        {order.shippingAddress.city},{" "}
                        {order.shippingAddress.state}{" "}
                        {order.shippingAddress.pincode}
                      </p>
                    )}
                  </div>

                  <div className="order-amount-col">
                    <p className="order-total-label">Total Amount</p>
                    <p className="order-total-val">
                      {formatINR(order.totalAmount)}
                    </p>
                  </div>
                </div>

                <div className="order-card-footer">
                  <span>
                    {order.razorpayPaymentId
                      ? `Payment ID: ${order.razorpayPaymentId}`
                      : "Payment ID unavailable"}
                  </span>
                  {order.paymentStatus === "paid" && (
                    <Link
                      to={`/payment-success?orderId=${order._id}`}
                      className="btn-xs"
                    >
                      View Receipt
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default UserDashboard;
