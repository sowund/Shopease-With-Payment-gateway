import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { useCart } from "../context/useCart";
import "../styles/Navbar.css";

function Navbar() {
  const { itemCount, openCart } = useCart();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleShopClick = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (location.pathname === "/") {
      const target = document.getElementById("products");
      target?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/#products");
    }
  };

  const handleHomeClick = () => {
    setMobileMenuOpen(false);
    if (location.pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleLogout = () => {
    setMobileMenuOpen(false);
    logout();
    if (
      location.pathname === "/admin" ||
      location.pathname === "/my-orders"
    ) {
      navigate("/");
    }
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo" onClick={handleHomeClick}>
          <span className="logo-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M6 7h12l-1.2 12.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M9 7V5.5a3 3 0 0 1 6 0V7"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span>ShopEase</span>
        </Link>

        <nav
          className={`navbar-links ${mobileMenuOpen ? "is-open" : ""}`}
          aria-label="Primary navigation"
        >
          <Link
            to="/"
            className={`nav-link ${location.pathname === "/" ? "active" : ""}`}
            onClick={handleHomeClick}
          >
            Home
          </Link>
          <a href="#products" className="nav-link" onClick={handleShopClick}>
            Shop
          </a>
          {isAuthenticated && (
            <Link
              to="/my-orders"
              className={`nav-link ${
                location.pathname === "/my-orders" ? "active" : ""
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              My Orders
            </Link>
          )}
          {isAdmin && (
            <Link
              to="/admin"
              className={`nav-link nav-admin-link ${
                location.pathname === "/admin" ? "active" : ""
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Admin Dashboard
            </Link>
          )}
          <div className="mobile-auth-row">
            {isAuthenticated ? (
              <button
                type="button"
                className="nav-link mobile-logout-btn"
                onClick={handleLogout}
              >
                Logout ({user?.name})
              </button>
            ) : (
              <Link
                to="/login"
                className="nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                Sign In
              </Link>
            )}
          </div>
        </nav>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <div className="user-pill">
              <span className="user-pill-name" title={user?.email}>
                {user?.name?.split(" ")[0]}
              </span>
              <button
                type="button"
                className="user-logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="auth-nav-btn">
              Sign In
            </Link>
          )}

          <button
            type="button"
            className="cart-trigger"
            onClick={openCart}
            aria-label={`Open shopping cart with ${itemCount} items`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 4h2l2.4 10.5a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.4-1.1L21 7H6.2"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="9.5" cy="19.5" r="1.5" fill="currentColor" />
              <circle cx="17.5" cy="19.5" r="1.5" fill="currentColor" />
            </svg>
            <span className="cart-label">Cart</span>
            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              {mobileMenuOpen ? (
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
