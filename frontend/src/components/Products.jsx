import { useEffect, useMemo, useState } from "react";
import { fetchProducts } from "../services/api";
import ProductCard from "./ProductCard";
import "../styles/Products.css";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      try {
        const data = await fetchProducts();
        if (!isMounted) return;
        setProducts(data || []);
        setError("");
      } catch (err) {
        if (!isMounted) return;
        const message =
          err.response?.data?.message ||
          "Unable to load products. Make sure the backend server and MongoDB are connected.";
        setError(message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadProducts();
    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(products.map((p) => p.category).filter(Boolean))
    );
    return ["All", ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((prev) => prev + 1);
  };

  return (
    <section id="products" className="products-section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Everyday Collection</h2>
            <p className="section-subtitle">
              Minimalist essentials crafted for everyday utility.
            </p>
          </div>
          {!loading && !error && (
            <span className="product-count">
              {filteredProducts.length} of {products.length} products
            </span>
          )}
        </div>

        {!loading && !error && products.length > 0 && (
          <div className="catalogue-controls">
            <div className="category-pills" role="group" aria-label="Filter by category">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`category-pill ${
                    selectedCategory === category ? "active" : ""
                  }`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="search-input-wrap">
              <input
                type="search"
                className="catalogue-search"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search products"
              />
            </div>
          </div>
        )}

        {loading && (
          <div className="products-grid" aria-busy="true">
            {[1, 2, 3, 4].map((skeleton) => (
              <div key={skeleton} className="product-skeleton">
                <div className="skeleton-img" />
                <div className="skeleton-line skeleton-title" />
                <div className="skeleton-line" />
                <div className="skeleton-line skeleton-short" />
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="products-status-box" role="alert">
            <p className="status-title">Could not fetch catalogue</p>
            <p className="status-text">{error}</p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleRetry}
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="products-status-box">
            <p className="status-title">No products found</p>
            <p className="status-text">
              Run the seed script (`npm run seed`) to insert initial products
              into MongoDB.
            </p>
          </div>
        )}

        {!loading && !error && products.length > 0 && filteredProducts.length === 0 && (
          <div className="products-status-box">
            <p className="status-title">No matching products</p>
            <p className="status-text">
              Try clearing your search term or switching categories.
            </p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
            >
              Reset Filters
            </button>
          </div>
        )}

        {!loading && !error && filteredProducts.length > 0 && (
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product._id || product.name}
                product={product}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Products;
