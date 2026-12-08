
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

import {
  ArrowLeft,
  ShoppingBag,
  MapPin,
  ShieldCheck,
  Truck,
  CheckCircle
} from 'lucide-react';

import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

// Load Razorpay checkout script
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');

    script.src = 'https://checkout.razorpay.com/v1/checkout.js';

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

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

  // Store pending order so retrying payment doesn't create duplicates
  const [pendingOrder, setPendingOrder] = useState(null);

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

  // Create order and open Razorpay checkout
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0 && !pendingOrder) {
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
      // STEP 1: Load Razorpay checkout
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error(
          'Unable to load Razorpay. Please check your internet connection.'
        );
      }

      // STEP 2: Create MongoDB order only if one doesn't already exist
      let order = pendingOrder;

      if (!order) {
        const orderItems = cartItems.map((item) => ({
          product: item._id || item.id,
          quantity: item.quantity
        }));

        const orderResponse = await API.post('/orders', {
          orderItems,
          shippingAddress: formData,
          paymentMethod: 'Razorpay'
        });

        if (!orderResponse.data.success) {
          throw new Error('Unable to create your order.');
        }

        order = orderResponse.data.order;

        // Save pending order for payment retries
        setPendingOrder(order);
      }

      // STEP 3: Create Razorpay payment order
      const paymentResponse = await API.post(
        `/payments/razorpay/order/${order._id}`
      );

      if (!paymentResponse.data.success) {
        throw new Error('Unable to initialize Razorpay payment.');
      }

      const paymentData = paymentResponse.data;

      // STEP 4: Configure Razorpay checkout
      const options = {
        key: paymentData.key,

        amount: paymentData.amount,
        currency: paymentData.currency,

        name: 'ShopSphere',
        description: 'Premium Shopping Experience',

        order_id: paymentData.razorpayOrderId,

        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone
        },

        notes: {
          localOrderId: order._id
        },

        theme: {
          color: '#AD8C5C'
        },

        // STEP 5: Verify payment on backend
        handler: async function (response) {
          try {
            const verificationResponse = await API.post(
              '/payments/razorpay/verify',
              {
                orderId: order._id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              }
            );

            if (verificationResponse.data.success) {
              // Payment verified successfully
              setCreatedOrder(verificationResponse.data.order);

              // Clear cart only after successful verification
              clearCart();

              setPendingOrder(null);
              setMessage('');
            } else {
              setMessage(
                verificationResponse.data.message ||
                'Payment verification failed.'
              );
            }

          } catch (error) {
            console.error('Payment verification error:', error);

            setMessage(
              error.response?.data?.message ||
              'Payment verification failed. Please contact support if money was deducted.'
            );

          } finally {
            setIsLoading(false);
          }
        },

        modal: {
          ondismiss: function () {
            setIsLoading(false);

            setMessage(
              'Payment was not completed. Your order is saved. You can retry payment.'
            );
          }
        }
      };

      // STEP 6: Open Razorpay popup
      const razorpay = new window.Razorpay(options);

      razorpay.on('payment.failed', function (response) {
        console.error('Payment failed:', response.error);

        setMessage(
          response.error?.description ||
          'Payment failed. Please try again.'
        );

        setIsLoading(false);
      });

      razorpay.open();

    } catch (error) {
      console.error('Checkout error:', error);

      setMessage(
        error.response?.data?.message ||
        error.message ||
        'Unable to process checkout. Please try again.'
      );

      setIsLoading(false);
    }
  };

  // PAYMENT SUCCESS SCREEN
  if (createdOrder) {
    return (
      <div className="checkout-empty">

        <CheckCircle
          size={65}
          color="#299D68"
        />

        <h2>Payment Successful!</h2>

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

          <strong>Order Status:</strong>
          <p>{createdOrder.orderStatus}</p>
        </div>

        <p>
          Your payment has been verified and your order is confirmed.
        </p>

        <button
          className="place-order-btn"
          onClick={() => navigate('/my-orders')}
        >
          View My Orders
        </button>

        <Link to="/">
          Continue Shopping
        </Link>

      </div>
    );
  }

  // EMPTY CART SCREEN
  if (cartItems.length === 0 && !pendingOrder) {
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
                  disabled={Boolean(pendingOrder)}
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
                    disabled={Boolean(pendingOrder)}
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
                    disabled={Boolean(pendingOrder)}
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
                  disabled={Boolean(pendingOrder)}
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
                    disabled={Boolean(pendingOrder)}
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
                    disabled={Boolean(pendingOrder)}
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
                  disabled={Boolean(pendingOrder)}
                />

              </div>

              {/* ERROR / PAYMENT MESSAGE */}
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
                  ? 'Opening Secure Payment...'
                  : pendingOrder
                    ? 'Retry Payment'
                    : 'Proceed to Payment'}
              </button>

              <p className="checkout-note">
                <ShieldCheck size={15} />
                Secure payments powered by Razorpay.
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

              {pendingOrder && cartItems.length === 0 && (
                <p>Your order is awaiting payment.</p>
              )}

            </div>

            {/* PRICE DETAILS */}
            <div className="checkout-price-details">

              <div>
                <span>Subtotal</span>
                <span>
                  {formatPrice(pendingOrder?.itemsPrice ?? subtotal)}
                </span>
              </div>

              <div>
                <span>Shipping</span>

                <span>
                  {(pendingOrder?.shippingPrice ?? shipping) === 0
                    ? 'FREE'
                    : formatPrice(pendingOrder?.shippingPrice ?? shipping)}
                </span>
              </div>

              {!pendingOrder && shipping === 0 && (
                <p className="free-shipping-note">
                  You've unlocked free shipping!
                </p>
              )}

              <div className="checkout-total">

                <strong>Total</strong>

                <strong>
                  {formatPrice(pendingOrder?.totalPrice ?? total)}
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
