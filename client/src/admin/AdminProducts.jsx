
import { useEffect, useState } from 'react';
import API from '../services/api';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Package,
  RefreshCw,
  Star,
  ImagePlus,
} from 'lucide-react';

const initialForm = {
  name: '',
  description: '',
  price: '',
  originalPrice: '',
  category: 'Fashion',
  image: '',
  imageFile: null,
  rating: '0',
  stock: '0',
  isFeatured: false,
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // FETCH PRODUCTS
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await API.get('/products');
      setProducts(response.data.products || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load products.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // OPEN ADD PRODUCT MODAL
  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setError('');
    setMessage('');
    setModalOpen(true);
  };

  // OPEN EDIT PRODUCT MODAL
  const openEditModal = (product) => {
    setEditingId(product._id);

    setForm({
      ...initialForm,
      name: product.name || '',
      description: product.description || '',
      price: product.price ?? '',
      originalPrice: product.originalPrice ?? '',
      category: product.category || 'Fashion',
      image: product.image || '',
      rating: product.rating ?? 0,
      stock: product.stock ?? 0,
      isFeatured: Boolean(product.isFeatured),
    });

    setError('');
    setMessage('');
    setModalOpen(true);
  };

  // CLOSE MODAL
  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingId(null);
    setForm({ ...initialForm });
    setError('');
  };

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // HANDLE IMAGE SELECTION
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(file.type)) {
      setError('Only JPG, PNG and WEBP images are allowed.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must not exceed 5 MB.');
      e.target.value = '';
      return;
    }

    setError('');

    const previewUrl = URL.createObjectURL(file);

    setForm((previous) => ({
      ...previous,
      imageFile: file,
      image: previewUrl,
    }));
  };

  // ADD OR UPDATE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');
      setMessage('');

      const productData = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        price: Number(form.price),
        originalPrice: Number(form.originalPrice || 0),
        rating: Number(form.rating || 0),
        stock: Number(form.stock || 0),
        isFeatured: form.isFeatured,
      };

      // Validate required fields
      if (
        !productData.name ||
        !productData.description ||
        !productData.category
      ) {
        throw new Error('Please fill in all required fields.');
      }

      // Validate image
      if (!editingId && !form.imageFile) {
        throw new Error('Please select a product image.');
      }

      // Validate numbers
      if (
        !Number.isFinite(productData.price) ||
        productData.price <= 0 ||
        !Number.isFinite(productData.originalPrice) ||
        productData.originalPrice < 0 ||
        !Number.isFinite(productData.rating) ||
        productData.rating < 0 ||
        productData.rating > 5 ||
        !Number.isInteger(productData.stock) ||
        productData.stock < 0
      ) {
        throw new Error(
          'Please enter valid price, rating and stock values.'
        );
      }

      // Create FormData for multipart image upload
      const formData = new FormData();

      Object.entries(productData).forEach(([key, value]) => {
        formData.append(key, String(value));
      });

      // Add image only when a new file is selected
      if (form.imageFile) {
        formData.append('image', form.imageFile);
      }

      // CREATE PRODUCT
      if (editingId) {
        await API.put(`/products/${editingId}`, formData);
        setMessage('Product updated successfully!');
      } else {
        await API.post('/products', formData);
        setMessage('Product added successfully!');
      }

      setModalOpen(false);
      setEditingId(null);
      setForm({ ...initialForm });

      await fetchProducts();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Something went wrong.'
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE PRODUCT
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmed) return;

    try {
      setError('');
      setMessage('');

      await API.delete(`/products/${id}`);

      setMessage('Product deleted successfully!');
      await fetchProducts();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete product.'
      );
    }
  };

  // SEARCH FILTER
  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="admin-loading">
        <RefreshCw className="admin-spin" size={28} />
        <p>Loading products...</p>
      </div>
    );
  }

  return (
    <div className="admin-products">

      {/* PAGE HEADER */}
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">
            STORE INVENTORY
          </span>

          <h1>Products</h1>

          <p>Manage your ShopSphere product catalogue.</p>
        </div>

        <button
          type="button"
          className="admin-primary-button"
          onClick={openAddModal}
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      {/* SUCCESS MESSAGE */}
      {message && (
        <div className="admin-success-message">
          {message}
        </div>
      )}

      {/* PAGE ERROR */}
      {error && !modalOpen && (
        <div className="admin-error">
          {error}
        </div>
      )}

      {/* SEARCH TOOLBAR */}
      <div className="admin-product-toolbar">
        <div className="admin-search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search products or categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <span className="admin-product-count">
          {filteredProducts.length} Products
        </span>
      </div>

      {/* PRODUCT LIST */}
      {filteredProducts.length === 0 ? (
        <div className="admin-empty">
          <Package size={42} />

          <h3>No products found</h3>

          <p>
            Try another search or add a new product.
          </p>

          <button
            type="button"
            className="admin-primary-button"
            onClick={openAddModal}
          >
            <Plus size={17} />
            Add Product
          </button>
        </div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table admin-product-table">

            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Rating</th>
                <th>Featured</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product._id}>

                  <td>
                    <div className="admin-product-cell">
                      <img
                        src={product.image}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />

                      <strong>{product.name}</strong>
                    </div>
                  </td>

                  <td>
                    <span className="admin-category">
                      {product.category}
                    </span>
                  </td>

                  <td className="admin-price">
                    ₹{Number(product.price).toLocaleString('en-IN')}
                  </td>

                  <td>
                    <span
                      className={`admin-stock ${
                        product.stock <= 5 ? 'low' : ''
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>

                  <td>
                    <span className="admin-rating">
                      <Star size={14} fill="currentColor" />
                      {product.rating ?? 0}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`admin-featured ${
                        product.isFeatured ? 'yes' : 'no'
                      }`}
                    >
                      {product.isFeatured ? 'Yes' : 'No'}
                    </span>
                  </td>

                  <td>
                    <div className="admin-action-buttons">
                      <button
                        type="button"
                        className="admin-edit-button"
                        onClick={() => openEditModal(product)}
                        title="Edit product"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        className="admin-delete-button"
                        onClick={() => handleDelete(product._id)}
                        title="Delete product"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      {modalOpen && (
        <div
          className="admin-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="admin-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="admin-modal-heading">
              <div>
                <span className="admin-eyebrow">
                  PRODUCT MANAGEMENT
                </span>

                <h2>
                  {editingId ? 'Edit Product' : 'Add New Product'}
                </h2>

                <p>
                  Enter the product details below.
                </p>
              </div>

              <button
                type="button"
                className="admin-modal-close"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL ERROR */}
            {error && (
              <div className="admin-error">
                {error}
              </div>
            )}

            {/* PRODUCT FORM */}
            <form
              onSubmit={handleSubmit}
              className="admin-product-form"
            >

              <label>
                Product Name *
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                />
              </label>

              <label>
                Description *
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe your product"
                  rows="4"
                  required
                />
              </label>

              <div className="admin-form-grid">

                <label>
                  Price (₹) *
                  <input
                    name="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Original Price (₹)
                  <input
                    name="originalPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.originalPrice}
                    onChange={handleChange}
                  />
                </label>

              </div>

              <div className="admin-form-grid">

                <label>
                  Category *
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="Fashion">Fashion</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Beauty">Beauty</option>
                    <option value="Home & Living">Home & Living</option>
                  </select>
                </label>

                <label>
                  Stock *
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={handleChange}
                    required
                  />
                </label>

              </div>

              {/* IMAGE UPLOAD */}
              <label className="admin-image-upload-label">
                Product Image *
                <span className="admin-image-upload-box">
                  <ImagePlus size={24} />

                  <strong>
                    {form.imageFile
                      ? 'Choose another image'
                      : 'Choose product image'}
                  </strong>

                  <small>
                    JPG, PNG or WEBP (Maximum 5 MB)
                  </small>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                  />
                </span>
              </label>

              {/* IMAGE PREVIEW */}
              {form.image && (
                <div className="admin-image-preview">
                  <span>Image Preview</span>

                  <img
                    src={form.image}
                    alt="Product preview"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}

              <div className="admin-form-grid">

                <label>
                  Rating (0–5)
                  <input
                    name="rating"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={form.rating}
                    onChange={handleChange}
                  />
                </label>

                <label className="admin-featured-checkbox">
                  <input
                    name="isFeatured"
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={handleChange}
                  />

                  <span>Featured Product</span>
                </label>

              </div>

              {/* FORM BUTTONS */}
              <div className="admin-modal-actions">

                <button
                  type="button"
                  className="admin-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Uploading...'
                    : editingId
                      ? 'Update Product'
                      : 'Add Product'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default AdminProducts;
