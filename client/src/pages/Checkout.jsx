
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

import {
  ArrowLeft,
  ShoppingBag,
  MapPin,
  ShieldCheck,
  Truck,
  CheckCircle,
  Package
} from 'lucide-react';

import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

function Checkout() {
  const navigate = useNavigate();

  const {
    cartItems,
    subtotal,
    clearCart
  } = useCart();

  const { user } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });

  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  const formatPrice = (price) =>
    `₹${Number(price).toLocaleString('en-IN')}`;

  const shipping = subtotal >= 3000 ? 0 : 99;
  const total = subtotal + shipping;

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

    setMessage('');
  };

  // Create order in MongoDB
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      navigate('/');
      return;
    }

    if (!user) {
      setMessage('Please log in before placing your order.');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      // Prepare products for backend
      const orderItems = cartItems.map((item) => ({
        product: item._id || item.id,
        quantity: item.quantity
      }));

      // Send order request
      const response = await API.post('/orders', {
        orderItems,
        shippingAddress: formData,
        paymentMethod: 'Razorpay'
      });

      if (response.data.success) {
        // Save order response for confirmation
        setCreatedOrder(response.data.order);

        // Clear cart only after successful order creation
        clearCart();
      }

    } catch (error) {
      console.error('Order creation error:', error);

      const errorMessage =
        error.response?.data?.message ||
        'Unable to place your order. Please try again.';

      setMessage(errorMessage);

    } finally {
      setIsLoading(false);
    }
  };

  // ORDER SUCCESS SCREEN
  if (createdOrder) {
    return (
      <div className="checkout-empty">

        <CheckCircle
          size={65}
          color="#299D68"
        />

        <h2>Order Created Successfully!</h2>

        <p>
          Thank you for shopping with ShopSphere.
        </p>

        <div className="checkout-message">
          <strong>Order ID:</strong>
          <p>{createdOrder._id}</p>

          <strong>Order Total:</strong>
          <p>{formatPrice(createdOrder.totalPrice)}</p>

          <strong>Payment Status:</strong>
          <p>{createdOrder.paymentStatus}</p>
        </div>

        <p>
          Your order has been saved. Payment will be completed
          when Razorpay integration is added.
        </p>

        <Link to="/">
          Continue Shopping
        </Link>

      </div>
    );
  }

  // EMPTY CART SCREEN
  if (cartItems.length === 0) {
    return (
      <div className="checkout-empty">
        <ShoppingBag size={55} />

        <h2>Your shopping bag is empty</h2>

        <p>
          Add some products before proceeding to checkout.
        </p>

        <Link to="/">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-page">

      {/* HEADER */}
      <header className="checkout-header">

        <Link to="/" className="checkout-brand">
          Shop<span>Sphere.</span>
        </Link>

        <div className="checkout-secure">
          <ShieldCheck size={18} />
          Secure Checkout
        </div>

      </header>

      <main className="checkout-container">

        {/* PAGE HEADING */}
        <div className="checkout-heading">

          <button
            className="checkout-back"
            onClick={() => navigate('/')}
          >
            <ArrowLeft size={17} />
            Continue Shopping
          </button>

          <span className="section-label">
            ALMOST YOURS
          </span>

          <h1>Checkout</h1>

          <p>
            Complete your details to prepare your order.
          </p>

        </div>

        <div className="checkout-layout">

          {/* SHIPPING FORM */}
          <section className="checkout-form-section">

            <div className="checkout-section-title">

              <MapPin size={21} />

              <div>
                <h2>Shipping Information</h2>

                <p>
                  Where should we deliver your order?
                </p>
              </div>

            </div>

            <form onSubmit={handleSubmit}>

              {/* FULL NAME */}
              <div className="checkout-input-group">

                <label>Full Name</label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  minLength={2}
                  maxLength={50}
                />

              </div>

              {/* EMAIL AND PHONE */}
              <div className="checkout-form-row">

                <div className="checkout-input-group">

                  <label>Email Address</label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                  />

                </div>

                <div className="checkout-input-group">

                  <label>Phone Number</label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    pattern="[6-9][0-9]{9}"
                    title="Enter a valid 10-digit Indian mobile number"
                    required
                  />

                </div>

              </div>

              {/* ADDRESS */}
              <div className="checkout-input-group">

                <label>Street Address</label>

                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="House number, street, area"
                  rows="3"
                  required
                />

              </div>

              {/* CITY AND STATE */}
              <div className="checkout-form-row">

                <div className="checkout-input-group">

                  <label>City</label>

                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Your city"
                    required
                  />

                </div>

                <div className="checkout-input-group">

                  <label>State</label>

                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="Your state"
                    required
                  />

                </div>

              </div>

              {/* PIN CODE */}
              <div className="checkout-input-group">

                <label>PIN Code</label>

                <input
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="6-digit PIN code"
                  pattern="[0-9]{6}"
                  title="Enter a valid 6-digit PIN code"
                  required
                />

              </div>

              {/* ERROR MESSAGE */}
              {message && (
                <div className="checkout-message">
                  {message}
                </div>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                className="place-order-btn"
                disabled={isLoading}
              >
                {isLoading
                  ? 'Creating Your Order...'
                  : 'Create Order'}
              </button>

              <p className="checkout-note">
                Your order will be saved before payment processing.
              </p>

            </form>

          </section>

          {/* ORDER SUMMARY */}
          <aside className="checkout-summary">

            <h2>Order Summary</h2>

            <div className="checkout-products">

              {cartItems.map((item) => (

                <div
                  className="checkout-product"
                  key={item._id || item.id}
                >

                  <div className="checkout-product-image">

                    <img
                      src={item.image}
                      alt={item.name}
                    />

                    <span>{item.quantity}</span>

                  </div>

                  <div className="checkout-product-info">

                    <h3>{item.name}</h3>

                    <p>{item.category}</p>

                  </div>

                  <strong>
                    {formatPrice(item.price * item.quantity)}
                  </strong>

                </div>

              ))}

            </div>

            {/* PRICE DETAILS */}
            <div className="checkout-price-details">

              <div>
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <div>
                <span>Shipping</span>

                <span>
                  {shipping === 0
                    ? 'FREE'
                    : formatPrice(shipping)}
                </span>
              </div>

              {shipping === 0 && (
                <p className="free-shipping-note">
                  You've unlocked free shipping!
                </p>
              )}

              <div className="checkout-total">

                <strong>Total</strong>

                <strong>
                  {formatPrice(total)}
                </strong>

              </div>

            </div>

            {/* SHIPPING BENEFIT */}
            <div className="checkout-benefit">

              <Truck size={20} />

              <div>
                <strong>
                  Free shipping above ₹3,000
                </strong>

                <p>
                  Delivered to your doorstep.
                </p>
              </div>

            </div>

          </aside>

        </div>

      </main>

    </div>
  );
}

export default Checkout;
