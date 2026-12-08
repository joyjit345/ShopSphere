
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
  ArrowLeft,
  Package,
  CheckCircle,
  Clock,
  Truck,
  MapPin,
  CreditCard,
  CalendarDays,
  ShieldCheck,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

import API from '../services/api';

function OrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrder = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await API.get(`/orders/${id}`);

      setOrder(response.data.order);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load order details.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatPrice = (price) => {
    return `₹${Number(price).toLocaleString('en-IN')}`;
  };

  const trackingSteps = [
    {
      label: 'Order Placed',
      description: 'Your order has been successfully placed.',
      icon: CheckCircle,
      statuses: ['Processing', 'Confirmed', 'Shipped', 'Delivered']
    },
    {
      label: 'Order Confirmed',
      description: 'Your order has been confirmed.',
      icon: Package,
      statuses: ['Confirmed', 'Shipped', 'Delivered']
    },
    {
      label: 'Shipped',
      description: 'Your package is on its way.',
      icon: Truck,
      statuses: ['Shipped', 'Delivered']
    },
    {
      label: 'Delivered',
      description: 'Your package has been delivered.',
      icon: CheckCircle,
      statuses: ['Delivered']
    }
  ];

  if (loading) {
    return (
      <div className="order-details-loading">
        <RefreshCw className="loading-spinner" size={30} />
        <p>Loading your order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-details-error">
        <AlertCircle size={42} />
        <h2>Order Not Found</h2>
        <p>{error || 'We could not find this order.'}</p>

        <Link to="/my-orders" className="order-back-button">
          <ArrowLeft size={17} />
          Back to My Orders
        </Link>
      </div>
    );
  }

  const currentStatus = order.orderStatus;

  const isCancelled = currentStatus === 'Cancelled';

  const paymentIsPaid = order.paymentStatus === 'Paid';

  return (
    <div className="order-details-page">

      {/* Header */}
      <header className="order-details-header">

        <Link to="/my-orders" className="order-details-back">
          <ArrowLeft size={18} />
          Back to My Orders
        </Link>

        <div className="order-details-title">
          <span>YOUR PURCHASE</span>
          <h1>Order Details</h1>
          <p>Everything about your ShopSphere order.</p>
        </div>

      </header>

      {/* Order Summary */}
      <section className="order-summary-card">

        <div>
          <span className="order-small-label">ORDER ID</span>
          <h2>#{order._id.slice(-8).toUpperCase()}</h2>
        </div>

        <div>
          <span className="order-small-label">ORDER DATE</span>
          <p>
            <CalendarDays size={15} />
            {formatDate(order.createdAt)}
          </p>
        </div>

        <div>
          <span className="order-small-label">ORDER STATUS</span>
          <span className={`order-status-badge ${currentStatus.toLowerCase()}`}>
            {currentStatus}
          </span>
        </div>

      </section>

      {/* Tracking */}
      <section className="order-tracking-card">

        <div className="order-section-heading">
          <div>
            <span>DELIVERY UPDATES</span>
            <h2>Track Your Order</h2>
          </div>

          <Package size={26} />
        </div>

        {isCancelled ? (
          <div className="tracking-cancelled">
            <AlertCircle size={22} />
            <div>
              <strong>Order Cancelled</strong>
              <p>This order has been cancelled.</p>
            </div>
          </div>
        ) : (
          <div className="tracking-timeline">

            {trackingSteps.map((step, index) => {
              const Icon = step.icon;

              const completed = step.statuses.includes(currentStatus);

              return (
                <div
                  className={`tracking-step ${completed ? 'completed' : ''}`}
                  key={step.label}
                >
                  <div className="tracking-icon">
                    <Icon size={19} />
                  </div>

                  <div className="tracking-step-content">
                    <h3>{step.label}</h3>
                    <p>{step.description}</p>
                  </div>

                  {completed && (
                    <CheckCircle
                      className="tracking-check"
                      size={18}
                    />
                  )}

                </div>
              );
            })}

          </div>
        )}

        <p className="tracking-note">
          <Clock size={15} />
          Tracking updates will appear here as your order progresses.
        </p>

      </section>

      {/* Products */}
      <section className="order-details-card">

        <div className="order-section-heading">
          <div>
            <span>YOUR ITEMS</span>
            <h2>Ordered Products</h2>
          </div>

          <Package size={25} />
        </div>

        <div className="order-products-list">

          {order.orderItems.map((item) => (
            <div className="order-product-row" key={item._id}>

              <img
                src={item.image}
                alt={item.name}
              />

              <div className="order-product-info">
                <h3>{item.name}</h3>
                <p>Quantity: {item.quantity}</p>
              </div>

              <strong>
                {formatPrice(item.price * item.quantity)}
              </strong>

            </div>
          ))}

        </div>

        <div className="order-price-breakdown">

          <div>
            <span>Subtotal</span>
            <strong>{formatPrice(order.itemsPrice)}</strong>
          </div>

          <div>
            <span>Shipping</span>
            <strong>
              {order.shippingPrice === 0
                ? 'FREE'
                : formatPrice(order.shippingPrice)}
            </strong>
          </div>

          <div className="order-grand-total">
            <span>Total Amount</span>
            <strong>{formatPrice(order.totalPrice)}</strong>
          </div>

        </div>

      </section>

      {/* Address and Payment */}
      <div className="order-details-grid">

        <section className="order-details-card">

          <div className="order-section-heading">
            <div>
              <span>DELIVERY INFORMATION</span>
              <h2>Shipping Address</h2>
            </div>

            <MapPin size={24} />
          </div>

          <div className="order-address">
            <strong>{order.shippingAddress.name}</strong>
            <p>{order.shippingAddress.address}</p>
            <p>
              {order.shippingAddress.city},{' '}
              {order.shippingAddress.state}
            </p>
            <p>PIN: {order.shippingAddress.pincode}</p>
            <p>{order.shippingAddress.phone}</p>
            <p>{order.shippingAddress.email}</p>
          </div>

        </section>

        <section className="order-details-card">

          <div className="order-section-heading">
            <div>
              <span>PAYMENT INFORMATION</span>
              <h2>Payment Details</h2>
            </div>

            <CreditCard size={24} />
          </div>

          <div className="order-payment-info">

            <div>
              <span>Payment Method</span>
              <strong>{order.paymentMethod}</strong>
            </div>

            <div>
              <span>Payment Status</span>

              <strong className={
                paymentIsPaid ? 'payment-paid' : 'payment-pending'
              }>
                {order.paymentStatus}
              </strong>
            </div>

            <div className="payment-security">
              <ShieldCheck size={19} />
              <span>
                Your order information is securely protected.
              </span>
            </div>

          </div>

        </section>

      </div>

      {/* Footer */}
      <div className="order-details-footer">
        <Link to="/" className="order-continue-shopping">
          Continue Shopping
        </Link>
      </div>

    </div>
  );
}

export default OrderDetails;
