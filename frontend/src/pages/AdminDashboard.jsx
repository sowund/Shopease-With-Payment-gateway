import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import {
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminOverview,
  fetchProducts,
  formatINR,
  updateAdminOrderStatus,
  updateAdminProduct,
} from "../services/api";
import "../styles/Dashboard.css";

const EMPTY_PRODUCT_FORM = {
  name: "",
  category: "",
  price: "",
  stock: "25",
  image: "/images/bag.png",
  description: "",
};

function AdminDashboard() {
  const { isAuthenticated, isAdmin, authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("orders");
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(isAuthenticated && isAdmin);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [editingProductId, setEditingProductId] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !isAdmin) return undefined;

    let isMounted = true;
    Promise.all([fetchAdminOverview(), fetchProducts()])
      .then(([overviewData, productList]) => {
        if (!isMounted) return;
        setStats(overviewData.stats);
        setOrders(overviewData.orders || []);
        setProducts(productList || []);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(
          err.response?.data?.message || "Unable to load admin dashboard."
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, isAdmin]);

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    setFeedback("");
    try {
      const updated = await updateAdminOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((order) => (order._id === orderId ? updated : order))
      );
      setFeedback(`Order status updated to "${nextStatus}".`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update order status."
      );
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFeedback("");
    setSavingProduct(true);

    try {
      const payload = {
        ...productForm,
        price: Number(productForm.price),
        stock: Number(productForm.stock),
      };

      if (editingProductId) {
        const updated = await updateAdminProduct(editingProductId, payload);
        setProducts((prev) =>
          prev.map((p) => (p._id === editingProductId ? updated : p))
        );
        setFeedback(`Updated "${updated.name}".`);
        setEditingProductId(null);
      } else {
        const created = await createAdminProduct(payload);
        setProducts((prev) => [...prev, created]);
        setStats((prev) =>
          prev ? { ...prev, totalProducts: prev.totalProducts + 1 } : prev
        );
        setFeedback(`Added "${created.name}" to catalogue.`);
      }
      setProductForm(EMPTY_PRODUCT_FORM);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save product.");
    } finally {
      setSavingProduct(false);
    }
  };

  const handleEditClick = (product) => {
    setEditingProductId(product._id);
    setProductForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock ?? 25),
      image: product.image,
      description: product.description,
    });
    setActiveTab("products");
  };

  const handleDeleteProduct = async (product) => {
    setError("");
    setFeedback("");
    try {
      await deleteAdminProduct(product._id);
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      setStats((prev) =>
        prev ? { ...prev, totalProducts: Math.max(0, prev.totalProducts - 1) } : prev
      );
      setFeedback(`Deleted "${product.name}".`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete product.");
    }
  };

  if (authLoading) {
    return (
      <section className="dashboard-section">
        <div className="container">
          <div className="dashboard-empty">Verifying admin session...</div>
        </div>
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="dashboard-section">
        <div className="container">
          <div className="dashboard-empty">
            <h1>Admin Sign In Required</h1>
            <p className="dashboard-subtitle">
              Please sign in with an administrator account to access store
              management.
            </p>
            <div style={{ marginTop: 20 }}>
              <Link
                to="/login"
                state={{ from: "/admin" }}
                className="btn btn-primary"
              >
                Sign In as Admin
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="dashboard-section">
        <div className="container">
          <div className="dashboard-empty">
            <h1>403 — Access Restricted</h1>
            <p className="dashboard-subtitle">
              Your account does not have administrator privileges.
            </p>
            <div style={{ marginTop: 20 }}>
              <Link to="/" className="btn btn-primary">
                Return to Store
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const filteredOrders =
    statusFilter === "all"
      ? orders
      : orders.filter((order) => order.paymentStatus === statusFilter);

  return (
    <section className="dashboard-section">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <span className="dashboard-eyebrow">Admin Control Center</span>
            <h1 className="dashboard-title">Store Overview & Management</h1>
            <p className="dashboard-subtitle">
              Monitor verified revenue, manage order fulfillment, and update
              products.
            </p>
          </div>
          <Link to="/" className="btn btn-outline">
            View Storefront
          </Link>
        </div>

        {error && (
          <div
            className="auth-error"
            role="alert"
            style={{ marginBottom: 18 }}
          >
            {error}
          </div>
        )}

        {feedback && (
          <div
            style={{
              marginBottom: 18,
              padding: "11px 14px",
              borderRadius: "8px",
              backgroundColor: "var(--success-soft)",
              color: "var(--success)",
              fontSize: "0.9rem",
              fontWeight: 600,
            }}
          >
            {feedback}
          </div>
        )}

        {loading && <div className="dashboard-empty">Loading analytics...</div>}

        {!loading && stats && (
          <>
            <div className="kpi-grid">
              <div className="kpi-card">
                <p className="kpi-label">Verified Revenue</p>
                <p className="kpi-value">{formatINR(stats.totalRevenue)}</p>
                <p className="kpi-note">From paid Razorpay orders</p>
              </div>
              <div className="kpi-card">
                <p className="kpi-label">Total Orders</p>
                <p className="kpi-value">{stats.totalOrders}</p>
                <p className="kpi-note">
                  {stats.paidOrders} paid • {stats.failedOrders} failed
                </p>
              </div>
              <div className="kpi-card">
                <p className="kpi-label">Pending Checkouts</p>
                <p className="kpi-value">{stats.pendingOrders}</p>
                <p className="kpi-note">Awaiting gateway completion</p>
              </div>
              <div className="kpi-card">
                <p className="kpi-label">Catalogue Products</p>
                <p className="kpi-value">{stats.totalProducts}</p>
                <p className="kpi-note">
                  {stats.lowStockProducts} low-stock item(s)
                </p>
              </div>
            </div>

            <div className="dashboard-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "orders"}
                className={`tab-btn ${activeTab === "orders" ? "active" : ""}`}
                onClick={() => setActiveTab("orders")}
              >
                Orders ({orders.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "products"}
                className={`tab-btn ${
                  activeTab === "products" ? "active" : ""
                }`}
                onClick={() => setActiveTab("products")}
              >
                Products ({products.length})
              </button>
            </div>

            {activeTab === "orders" && (
              <div className="panel-card">
                <div className="panel-toolbar">
                  <h2 className="panel-title">Customer Orders</h2>
                  <div className="filter-pills">
                    {["all", "paid", "pending", "failed"].map((status) => (
                      <button
                        key={status}
                        type="button"
                        className={`filter-pill ${
                          statusFilter === status ? "active" : ""
                        }`}
                        onClick={() => setStatusFilter(status)}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <p className="dashboard-subtitle">
                    No orders match the selected filter.
                  </p>
                ) : (
                  <div className="table-scroll">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Customer</th>
                          <th>Items</th>
                          <th>Amount</th>
                          <th>Payment</th>
                          <th>Fulfillment</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.map((order) => (
                          <tr key={order._id}>
                            <td className="mono">
                              <div>{order.razorpayOrderId}</div>
                              <small style={{ color: "var(--text-muted)" }}>
                                {new Date(order.createdAt).toLocaleDateString(
                                  "en-IN"
                                )}
                              </small>
                            </td>
                            <td>
                              <strong>{order.customerName}</strong>
                              <div style={{ color: "var(--text-muted)" }}>
                                {order.customerEmail}
                              </div>
                            </td>
                            <td>
                              {order.products
                                .map((p) => `${p.name} ×${p.quantity}`)
                                .join(", ")}
                            </td>
                            <td>
                              <strong>{formatINR(order.totalAmount)}</strong>
                            </td>
                            <td>
                              <span
                                className={`status-pill ${order.paymentStatus}`}
                              >
                                {order.paymentStatus}
                              </span>
                            </td>
                            <td>
                              <select
                                className="status-select"
                                value={order.orderStatus || "Processing"}
                                onChange={(e) =>
                                  handleOrderStatusChange(
                                    order._id,
                                    e.target.value
                                  )
                                }
                                aria-label={`Fulfillment status for ${order.razorpayOrderId}`}
                              >
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === "products" && (
              <div className="admin-products-layout">
                <form
                  className="panel-card admin-form-grid"
                  onSubmit={handleProductSubmit}
                >
                  <h2 className="panel-title">
                    {editingProductId ? "Edit Product" : "Add New Product"}
                  </h2>

                  <div className="admin-field">
                    <label htmlFor="prod-name">Product Name</label>
                    <input
                      id="prod-name"
                      type="text"
                      value={productForm.name}
                      onChange={(e) =>
                        setProductForm((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div className="admin-field">
                    <label htmlFor="prod-category">Category</label>
                    <input
                      id="prod-category"
                      type="text"
                      placeholder="e.g. Accessories"
                      value={productForm.category}
                      onChange={(e) =>
                        setProductForm((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div className="admin-form-row">
                    <div className="admin-field">
                      <label htmlFor="prod-price">Price (INR)</label>
                      <input
                        id="prod-price"
                        type="number"
                        min="1"
                        value={productForm.price}
                        onChange={(e) =>
                          setProductForm((prev) => ({
                            ...prev,
                            price: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                    <div className="admin-field">
                      <label htmlFor="prod-stock">Stock</label>
                      <input
                        id="prod-stock"
                        type="number"
                        min="0"
                        value={productForm.stock}
                        onChange={(e) =>
                          setProductForm((prev) => ({
                            ...prev,
                            stock: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="admin-field">
                    <label htmlFor="prod-image">Image Path / URL</label>
                    <input
                      id="prod-image"
                      type="text"
                      value={productForm.image}
                      onChange={(e) =>
                        setProductForm((prev) => ({
                          ...prev,
                          image: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div className="admin-field">
                    <label htmlFor="prod-desc">Description</label>
                    <textarea
                      id="prod-desc"
                      rows="3"
                      value={productForm.description}
                      onChange={(e) =>
                        setProductForm((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div style={{ display: "flex", gap: 10 }}>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      style={{ flex: 1 }}
                      disabled={savingProduct}
                    >
                      {savingProduct
                        ? "Saving..."
                        : editingProductId
                        ? "Update Product"
                        : "Add Product"}
                    </button>
                    {editingProductId && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => {
                          setEditingProductId(null);
                          setProductForm(EMPTY_PRODUCT_FORM);
                        }}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="panel-card">
                  <h2 className="panel-title" style={{ marginBottom: 16 }}>
                    Catalogue Inventory
                  </h2>
                  <div className="table-scroll">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Category</th>
                          <th>Price</th>
                          <th>Stock</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.map((product) => (
                          <tr key={product._id}>
                            <td>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 10,
                                }}
                              >
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  className="admin-product-thumb"
                                />
                                <strong>{product.name}</strong>
                              </div>
                            </td>
                            <td>{product.category}</td>
                            <td>{formatINR(product.price)}</td>
                            <td>{product.stock ?? 25}</td>
                            <td>
                              <div className="row-actions">
                                <button
                                  type="button"
                                  className="btn-xs"
                                  onClick={() => handleEditClick(product)}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="btn-xs danger"
                                  onClick={() => handleDeleteProduct(product)}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default AdminDashboard;
