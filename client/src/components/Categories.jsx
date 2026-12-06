
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

const categories = [
  {
    id: 1,
    name: 'Fashion',
    subtitle: 'Style that defines you',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=900',
    count: 'Explore Collection'
  },
  {
    id: 2,
    name: 'Electronics',
    subtitle: 'Technology meets lifestyle',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900',
    count: 'Explore Collection'
  },
  {
    id: 3,
    name: 'Beauty',
    subtitle: 'Your everyday essentials',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900',
    count: 'Explore Collection'
  },
  {
    id: 4,
    name: 'Home & Living',
    subtitle: 'Make your space beautiful',
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900',
    count: 'Explore Collection'
  }
];

function Categories({ onSelectCategory }) {
  const handleCategoryClick = (event, categoryName) => {
    event.preventDefault();

    // Tell App.jsx which category was selected
    onSelectCategory?.(categoryName);

    // Scroll to the products section
    document.getElementById('products')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  };

  return (
    <section className="categories-section" id="categories">

      <div className="section-heading">
        <div>
          <span className="section-label">EXPLORE OUR WORLD</span>
          <h2>
            Shop by <span>Category.</span>
          </h2>
        </div>

        <p>
          Discover thoughtfully selected collections
          designed to elevate your everyday lifestyle.
        </p>
      </div>

      <div className="categories-grid">
        {categories.map((category, index) => (
          <motion.a
            href="#products"
            className="category-card"
            key={category.id}
            onClick={(event) =>
              handleCategoryClick(event, category.name)
            }
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{
              duration: 0.6,
              delay: index * 0.12
            }}
            whileHover={{ y: -8 }}
          >
            <img
              src={category.image}
              alt={category.name}
            />

            <div className="category-overlay"></div>

            <div className="category-info">
              <span>{category.count}</span>
              <h3>{category.name}</h3>
              <p>{category.subtitle}</p>
            </div>

            <div className="category-arrow">
              <ArrowUpRight size={21} />
            </div>
          </motion.a>
        ))}
      </div>

    </section>
  );
}

export default Categories;
