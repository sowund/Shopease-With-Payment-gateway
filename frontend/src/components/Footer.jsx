function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <span className="footer-brand">ShopEase – Modern Lifestyle Store</span>
        <span>
          © {new Date().getFullYear()} ShopEase. Secured with Razorpay Test Mode.
        </span>
      </div>
    </footer>
  );
}

export default Footer;
