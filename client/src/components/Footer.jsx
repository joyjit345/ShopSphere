
function Footer() {
  const handleNewsletter = (e) => {
    e.preventDefault();

    alert('Thank you for subscribing to ShopSphere!');

    e.target.reset();
  };

  return (
    <footer className="footer" id="footer">

      {/* Newsletter Section */}
      <div className="footer-newsletter" id="about">

        <div className="newsletter-content">
          <span className="footer-label">STAY IN THE LOOP</span>

          <h2>
            Something beautiful
            <br />
            is on its way.
          </h2>

          <p>
            Subscribe to our newsletter for exclusive offers,
            new arrivals and shopping inspiration.
          </p>
        </div>

        <form className="newsletter-form" onSubmit={handleNewsletter}>
          <input
            type="email"
            placeholder="Enter your email address"
            aria-label="Email address"
            required
          />

          <button type="submit" aria-label="Subscribe">
            ➤
          </button>
        </form>

      </div>


      {/* Main Footer */}
      <div className="footer-main">

        {/* Brand */}
        <div className="footer-brand">

          <a href="/" className="footer-logo">
            SHOP<span>SPHERE</span><span>.</span>
          </a>

          <p>
            Discover a world of thoughtful design,
            timeless style and everyday essentials.
            Shopping made extraordinary.
          </p>

          {/* Social Links */}
          <div className="footer-socials">

            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              ◎
            </a>

            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
            >
              𝕏
            </a>

            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
            >
              ▶
            </a>

            <a
              href="mailto:support@shopsphere.com"
              aria-label="Email"
            >
              ✉
            </a>

          </div>
        </div>


        {/* Shop */}
        <div className="footer-column">
          <h4>SHOP</h4>

          <a href="#categories">All Categories</a>
          <a href="#products">New Arrivals</a>
          <a href="#products">Best Sellers</a>
          <a href="#products">Featured Products</a>
        </div>


        {/* Support */}
        <div className="footer-column">
          <h4>SUPPORT</h4>

          <a href="#about">Contact Us</a>
          <a href="#about">FAQs</a>
          <a href="#about">Shipping Information</a>
          <a href="#about">Returns & Refunds</a>
        </div>


        {/* Company */}
        <div className="footer-column">
          <h4>COMPANY</h4>

          <a href="#about">About Us</a>
          <a href="#about">Our Story</a>
          <a href="#about">Privacy Policy</a>
          <a href="#about">Terms & Conditions</a>
        </div>

      </div>


      {/* Bottom Bar */}
      <div className="footer-bottom">

        <p>
          © {new Date().getFullYear()} ShopSphere.
          All rights reserved.
        </p>

        <div className="footer-bottom-links">
          Made with <span className="footer-heart">♥</span> and elegance
          <span className="footer-arrow">↗</span>
        </div>

      </div>

    </footer>
  );
}

export default Footer;
