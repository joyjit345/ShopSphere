
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  ArrowLeft,
  ArrowRight,
  Package,
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  MapPin,
  CalendarDays,
  RefreshCw
} from 'lucide-react';

import API from '../services/api';

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch logged-in user's orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await API.get('/orders/myorders');

      setOrders(response.data.orders || []);

    } catch (error) {
      setError(
        error.response?.data?.message ||
        'Unable to load your orders. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  // Format price
  const formatPrice = (price) => {
    return `₹${Number(price).toLocaleString('en-IN')}`;
  };

  // Order status icon
  const getStatusIcon = (status) => {
    switch (status) {
      case 'Delivered':
        return <CheckCircle size={16} />;

      case 'Shipped':
        return <Truck size={16} />;

      case 'Cancelled':
        return <XCircle size={16} />;

      case 'Confirmed':
        return <CheckCircle size={16} />;

      default:
        return <Clock size={16} />;
    }
  };

  // Payment status styling
  const getPaymentClass = (status) => {
    if (status === 'Paid') return 'paid';
    if (status === 'Failed') return 'failed';
    return 'pending';
  };

  // Loading screen
  if (loading) {
    return (
      <div className="orders-loading">
        <div className="orders-spinner"></div>
        <p>Loading your orders...</p>
      </div>
    );
  }

  return (
    <main className="my-orders-page">

      {/* Header */}
      <div className="orders-header">

        <Link to="/account" className="orders-back-link">
          <ArrowLeft size={18} />
          Back to Account
        </Link>

        <div className="orders-heading">
          <span className="orders-eyebrow">
            YOUR SHOPSPHERE EXPERIENCE
          </span>

          <h1>My Orders<span>.</span></h1>

          <p>
            Keep track of your purchases and stay updated
            on every delivery.
          </p>
        </div>

        <div className="orders-count">
          <Package size={19} />
          <span>{orders.length} Orders</span>
        </div>

      </div>

      <div className="orders-container">

        {/* Error */}
        {error && (
          <div className="orders-error">
            <p>{error}</p>

            <button onClick={fetchOrders}>
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!error && orders.length === 0 && (
          <div className="orders-empty">

            <div className="orders-empty-icon">
              <ShoppingBag size={42} />
            </div>

            <h2>No orders yet</h2>

            <p>
              Your shopping journey starts here.
              Explore our collection and find something you love.
            </p>

            <Link to="/" className="orders-shop-btn">
              Start Shopping
            </Link>

          </div>
        )}

        {/* Orders list */}
        {!error && orders.length > 0 && (
          <div className="orders-list">

            {orders.map((order) => (

              <article className="order-card" key={order._id}>

                {/* Order top section */}
                <div className="order-card-header">

                  <div>
                    <span className="order-label">
                      ORDER ID
                    </span>

                    <h3>
                      #{order._id.slice(-8).toUpperCase()}
                    </h3>
                  </div>

                  <div className={`order-status ${order.orderStatus.toLowerCase()}`}>
                    {getStatusIcon(order.orderStatus)}
                    {order.orderStatus}
                  </div>

                </div>

                {/* Order details */}
                <div className="order-meta">

                  <div>
                    <CalendarDays size={16} />
                    <span>{formatDate(order.createdAt)}</span>
                  </div>

                  <div>
                    <Package size={16} />
                    <span>
                      {order.orderItems.length} Product(s)
                    </span>
                  </div>

                </div>

                {/* Product items */}
                <div className="order-products">

                  {order.orderItems.map((item) => (

                    <div className="order-product" key={item._id}>

                      <div className="order-product-image">
                        <img
                          src={item.image}
                          alt={item.name}
                        />
                      </div>

                      <div className="order-product-info">
                        <h4>{item.name}</h4>

                        <p>
                          Quantity: {item.quantity}
                        </p>

                        <span>
                          {formatPrice(item.price)}
                        </span>
                      </div>

                    </div>

                  ))}

                </div>

                {/* Shipping and payment */}
                <div className="order-extra">

                  <div className="order-shipping">

                    <MapPin size={16} />

                    <div>
                      <span className="order-label">
                        DELIVERY ADDRESS
                      </span>

                      <p>
                        {order.shippingAddress.city},{' '}
                        {order.shippingAddress.state},{' '}
                        {order.shippingAddress.pincode}
                      </p>
                    </div>

                  </div>

                  <div className="order-payment">

                    <span className="order-label">
                      PAYMENT
                    </span>

                    <p>{order.paymentMethod}</p>

                    <span className={`payment-status ${getPaymentClass(order.paymentStatus)}`}>
                      {order.paymentStatus}
                    </span>

                  </div>

                </div>

                {/* Order total and View Details */}
                <div className="order-card-footer">

                  <div>
                    <span className="order-label">
                      TOTAL AMOUNT
                    </span>

                    <h3>
                      {formatPrice(order.totalPrice)}
                    </h3>
                  </div>

                  <Link
                    to={`/order/${order._id}`}
                    className="order-view-details-btn"
                  >
                    View Details
                    <ArrowRight size={16} />
                  </Link>

                </div>

              </article>

            ))}

          </div>
        )}

      </div>

    </main>
  );
}

export default MyOrders;
