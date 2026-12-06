
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import ProductScene from './ProductScene';

function Hero() {
  return (
    <section className="hero">

      {/* Left content */}
      <motion.div
        className="hero-content"
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
      >

        <div className="hero-tag">
          <Sparkles size={15} />
          <span>THE ART OF MODERN SHOPPING</span>
        </div>

        <h1>
          Elevate Your
          <br />
          Everyday <span>Style.</span>
        </h1>

        <p>
          Discover a world of thoughtfully curated products.
          Experience shopping where premium design meets
          everyday essentials.
        </p>

        <div className="hero-buttons">

          <a href="#products" className="primary-btn">
            Explore Collection
            <ArrowRight size={18} />
          </a>

          <a href="#categories" className="secondary-btn">
            Discover More
          </a>

        </div>

        <div className="hero-stats">

          <div>
            <h3>500+</h3>
            <span>Products</span>
          </div>

          <div>
            <h3>50+</h3>
            <span>Brands</span>
          </div>

          <div>
            <h3>10k+</h3>
            <span>Customers</span>
          </div>

        </div>

      </motion.div>

      {/* Right 3D section */}
      <motion.div
        className="hero-visual"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
      >

        <div className="hero-circle"></div>

        <ProductScene />

        <div className="floating-label">
          <span>✦</span>
          Premium Collection
        </div>

        <div className="hero-number">
          01 / 04
        </div>

      </motion.div>

    </section>
  );
}

export default Hero;
