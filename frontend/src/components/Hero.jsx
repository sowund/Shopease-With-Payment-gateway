import "../styles/Hero.css";

function Hero() {
  const scrollToProducts = () => {
    const section = document.getElementById("products");
    section?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="hero">
      <div className="container hero-grid">
        <div className="hero-content">
          <span className="hero-eyebrow">ShopEase • Modern Lifestyle Store</span>
          <h1 className="hero-title">Find Your Everyday Essentials</h1>
          <p className="hero-subtitle">
            Thoughtfully curated bags, audio gear, outerwear, and denim built for
            daily comfort, enduring quality, and understated style.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={scrollToProducts}
            >
              Shop Now
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M5 12h14M13 6l6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <div className="hero-meta">
              <span>Free Shipping</span>
              <span aria-hidden="true">•</span>
              <span>Secure Razorpay Checkout</span>
            </div>
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="hero-card hero-card-main">
            <img src="/images/jackent.jpg" alt="Classic leather jacket" />
          </div>
          <div className="hero-card-stack">
            <div className="hero-card hero-card-sm">
              <img src="/images/bag.png" alt="Minimalist SoftBag" />
            </div>
            <div className="hero-card hero-card-sm">
              <img src="/images/headphone.jpg" alt="Studio headphones" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
