
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import {
  Heart,
  ShoppingBag,
  Star,
  ArrowRight
} from 'lucide-react';

import API from '../services/api';

function Products({
  onAddToCart,
  selectedCategory = 'All',
  onCategoryChange
}) {
  const [products, setProducts] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const categories = [
    'All',
    'Fashion',
    'Electronics',
    'Beauty',
    'Home & Living'
  ];

  // Fetch products from MongoDB
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await API.get('/products');

        const fetchedProducts = response.data.products.map((product) => {
          const oldPrice = product.originalPrice || 0;

          const discount =
            oldPrice > product.price
              ? `${Math.round(
                  ((oldPrice - product.price) / oldPrice) * 100
                )}% OFF`
              : null;

          return {
            ...product,
            id: product._id,
            oldPrice,
            discount
          };
        });

        setProducts(fetchedProducts);

      } catch (err) {
        console.error('Error fetching products:', err);

        setError(
          err.response?.data?.message ||
          'Unable to load products. Please try again.'
        );

      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Filter products based on selected category
  const filteredProducts =
    selectedCategory === 'All'
      ? products
      : products.filter(
          (product) => product.category === selectedCategory
        );

  // Wishlist functionality
  const toggleWishlist = (id) => {
    setWishlist((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  return (
    <section className="products-section" id="products">

      {/* Section Heading */}
      <div className="section-heading">
        <div>
          <span className="section-label">
            OUR BEST COLLECTION
          </span>

          <h2>
            Featured <span>Products.</span>
          </h2>
        </div>

        <p>
          Explore our handpicked selection of
          premium everyday essentials.
        </p>
      </div>

      {/* Category Filter Buttons */}
      <div className="product-filters">
        {categories.map((category) => (
          <button
            key={category}
            className={`filter-btn ${
              selectedCategory === category ? 'active' : ''
            }`}
            onClick={() => onCategoryChange?.(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Product Count */}
      {!loading && !error && (
        <p className="product-count">
          Showing {filteredProducts.length}{' '}
          {filteredProducts.length === 1 ? 'product' : 'products'}
          {selectedCategory !== 'All' && ` in ${selectedCategory}`}
        </p>
      )}

      {/* Loading State */}
      {loading && (
        <div className="products-message">
          <p>Loading our premium collection...</p>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="products-message">
          <p>{error}</p>

          <button
            onClick={() => window.location.reload()}
            className="add-cart-btn"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty Database State */}
      {!loading && !error && products.length === 0 && (
        <div className="products-message">
          <p>No products available right now.</p>
        </div>
      )}

      {/* No Products in Selected Category */}
      {!loading &&
        !error &&
        products.length > 0 &&
        filteredProducts.length === 0 && (
          <div className="products-message">
            <p>No products found in this category.</p>

            <button
              className="add-cart-btn"
              onClick={() => onCategoryChange?.('All')}
            >
              View All Products
            </button>
          </div>
        )}

      {/* Products Grid */}
      {!loading && !error && filteredProducts.length > 0 && (
        <div className="products-grid">

          {filteredProducts.map((product, index) => (
            <motion.div
              className="product-card"
              key={product.id}
              initial={{ opacity: 0, y: 35 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: index * 0.1
              }}
              whileHover={{ y: -7 }}
            >

              {/* Product Image */}
              <div className="product-image">

                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                />

                {product.discount && (
                  <span className="discount-badge">
                    {product.discount}
                  </span>
                )}

                {/* Wishlist Button */}
                <button
                  className={`wishlist-btn ${
                    wishlist.includes(product.id) ? 'active' : ''
                  }`}
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                >
                  <Heart
                    size={19}
                    fill={
                      wishlist.includes(product.id)
                        ? 'currentColor'
                        : 'none'
                    }
                  />
                </button>

              </div>

              {/* Product Details */}
              <div className="product-details">

                <span className="product-category">
                  {product.category}
                </span>

                <h3>{product.name}</h3>

                <div className="product-rating">
                  <Star
                    size={15}
                    fill="#D4A84F"
                    color="#D4A84F"
                  />

                  <span>{product.rating}</span>
                </div>

                {/* Price and Cart */}
                <div className="product-bottom">

                  <div className="product-prices">

                    <strong>
                      ₹{product.price.toLocaleString('en-IN')}
                    </strong>

                    {product.oldPrice > product.price && (
                      <del>
                        ₹{product.oldPrice.toLocaleString('en-IN')}
                      </del>
                    )}

                  </div>

                  <button
                    className="add-cart-btn"
                    onClick={() => onAddToCart?.(product)}
                    disabled={product.stock <= 0}
                  >
                    <ShoppingBag size={17} />

                    {product.stock > 0 ? 'Add' : 'Out of Stock'}
                  </button>

                </div>

              </div>

            </motion.div>
          ))}

        </div>
      )}

      {/* Products Footer */}
      <div className="products-footer">
        <button
          className="explore-products-btn"
          onClick={() => onCategoryChange?.('All')}
        >
          Explore All Products
          <ArrowRight size={17} />
        </button>
      </div>

    </section>
  );
}

export default Products;
