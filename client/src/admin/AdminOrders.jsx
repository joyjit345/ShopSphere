
import { useEffect, useMemo, useState } from 'react';

import {
  Search,
  RefreshCw,
  ShoppingBag,
  IndianRupee,
  Package,
  Clock,
  ChevronDown,
  CalendarDays
} from 'lucide-react';

import API from '../services/api';

const STATUSES = [
  'Processing',
  'Confirmed',
  'Shipped',
  'Delivered',
  'Cancelled'
];

const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(price) || 0);

const formatDate = (date) => {
  if (!date) return 'N/A';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return 'N/A';

  return parsedDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');

  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchOrders = async (showRefresh = false) => {
    try {
      setError('');
      setMessage('');

      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await API.get('/orders');

      const fetchedOrders = response.data.orders;

      setOrders(
        Array.isArray(fetchedOrders) ? fetchedOrders : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load orders. Please try again.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const customerName =
        order.user?.name ||
        order.shippingAddress?.name ||
        '';

      const customerEmail =
        order.user?.email ||
        order.shippingAddress?.email ||
        '';

      const searchText = [
        order._id,
        customerName,
        customerEmail
      ].join(' ').toLowerCase();

      const matchesSearch = searchText.includes(
        search.trim().toLowerCase()
      );

      const matchesStatus =
        statusFilter === 'All' ||
        order.orderStatus === statusFilter;

      const matchesPayment =
        paymentFilter === 'All' ||
        order.paymentStatus === paymentFilter;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const totalRevenue = orders
    .filter((order) => order.paymentStatus === 'Paid')
    .reduce(
      (total, order) => total + (Number(order.totalPrice) || 0),
      0
    );

  const pendingPayments = orders.filter(
    (order) => order.paymentStatus === 'Pending'
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.orderStatus === 'Delivered'
  ).length;

  const updateStatus = async (orderId, newStatus) => {
    const currentOrder = orders.find(
      (order) => order._id === orderId
    );

    if (!currentOrder || currentOrder.orderStatus === newStatus) {
      return;
    }

    if (
      ['Delivered', 'Cancelled'].includes(currentOrder.orderStatus)
    ) {
      setError('This order can no longer be updated.');
      return;
    }

    if (newStatus === 'Delivered' && currentOrder.paymentMethod === 'Razorpay' &&
        currentOrder.paymentStatus !== 'Paid') {
      setError('An unpaid Razorpay order cannot be marked as delivered.');
      return;
    }

    try {
      setUpdatingId(orderId);
      setError('');
      setMessage('');

      const response = await API.put(
        `/orders/${orderId}/status`,
        { orderStatus: newStatus }
      );

      if (response.data.order) {
        setOrders((previousOrders) =>
          previousOrders.map((order) =>
            order._id === orderId
              ? { ...order, ...response.data.order }
              : order
          )
        );
      } else {
        await fetchOrders();
      }

      setMessage(
        response.data.message || 'Order status updated successfully.'
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not update order status.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Delivered':
        return 'delivered';
      case 'Shipped':
        return 'shipped';
      case 'Confirmed':
        return 'confirmed';
      case 'Cancelled':
        return 'cancelled';
      default:
        return 'processing';
    }
  };

  const getPaymentClass = (status) => {
    return status === 'Paid' ? 'paid' : 'unpaid';
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <RefreshCw size={28} className="spin-icon" />
        <p>Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="admin-page">

      {/* Page Heading */}

      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">STORE MANAGEMENT</span>
          <h1>Orders</h1>
          <p>Manage customer orders and track deliveries.</p>
        </div>

        <button
          className="admin-refresh-btn"
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'spin-icon' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}

      <div className="admin-stats-grid">

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <ShoppingBag size={21} />
          </div>
          <div>
            <span>Total Orders</span>
            <h2>{orders.length}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <IndianRupee size={21} />
          </div>
          <div>
            <span>Paid Revenue</span>
            <h2>{formatPrice(totalRevenue)}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending Payments</span>
            <h2>{pendingPayments}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <Package size={21} />
          </div>
          <div>
            <span>Delivered Orders</span>
            <h2>{deliveredOrders}</h2>
          </div>
        </div>

      </div>

      {/* Notifications */}

      {error && (
        <div className="admin-alert admin-alert-error">
          {error}
        </div>
      )}

      {message && (
        <div className="admin-alert admin-alert-success">
          {message}
        </div>
      )}

      {/* Search and Filters */}

      <div className="admin-toolbar">

        <div className="admin-search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search order ID, customer or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="admin-filter-box">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Order Statuses</option>

            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <ChevronDown size={16} />
        </div>

        <div className="admin-filter-box">
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
          >
            <option value="All">All Payments</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>

          <ChevronDown size={16} />
        </div>

      </div>

      {/* Orders Table */}

      <div className="admin-table-card">

        <div className="admin-table-heading">
          <div>
            <h3>All Orders</h3>
            <p>{filteredOrders.length} orders found</p>
          </div>
        </div>

        <div className="admin-table-wrapper">

          <table className="admin-table">

            <thead>
              <tr>
                <th>ORDER</th>
                <th>CUSTOMER</th>
                <th>DATE</th>
                <th>AMOUNT</th>
                <th>PAYMENT</th>
                <th>STATUS</th>
                <th>UPDATE STATUS</th>
              </tr>
            </thead>

            <tbody>

              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="admin-empty">
                    No orders found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const isLocked = [
                    'Delivered',
                    'Cancelled'
                  ].includes(order.orderStatus);

                  const customerName =
                    order.user?.name ||
                    order.shippingAddress?.name ||
                    'Customer';

                  const customerEmail =
                    order.user?.email ||
                    order.shippingAddress?.email ||
                    '';

                  return (
                    <tr key={order._id}>

                      <td>
                        <span className="admin-order-id">
                          #{order._id.slice(-8).toUpperCase()}
                        </span>
                        <small>
                          {order.orderItems?.length || 0} items
                        </small>
                      </td>

                      <td>
                        <strong>{customerName}</strong>
                        <small>{customerEmail}</small>
                      </td>

                      <td>
                        <CalendarDays
                          size={13}
                          style={{
                            display: 'inline',
                            marginRight: 6,
                            verticalAlign: 'middle'
                          }}
                        />
                        {formatDate(order.createdAt)}
                      </td>

                      <td>
                        <strong>
                          {formatPrice(order.totalPrice)}
                        </strong>
                      </td>

                      <td>
                        <span
                          className={`admin-payment-badge ${getPaymentClass(order.paymentStatus)}`}
                        >
                          {order.paymentStatus}
                        </span>
                        <small>{order.paymentMethod}</small>
                      </td>

                      <td>
                        <span
                          className={`admin-status-badge ${getStatusClass(order.orderStatus)}`}
                        >
                          {order.orderStatus}
                        </span>
                      </td>

                      <td>
                        <div className="admin-status-select">

                          <select
                            value={order.orderStatus}
                            disabled={
                              isLocked ||
                              updatingId === order._id
                            }
                            onChange={(e) =>
                              updateStatus(
                                order._id,
                                e.target.value
                              )
                            }
                          >
                            {STATUSES.map((status) => (
                              <option
                                key={status}
                                value={status}
                              >
                                {status}
                              </option>
                            ))}
                          </select>

                          {updatingId === order._id ? (
                            <RefreshCw
                              size={14}
                              className="spin-icon"
                            />
                          ) : (
                            <ChevronDown size={14} />
                          )}

                        </div>
                      </td>

                    </tr>
                  );
                })
              )}

            </tbody>
          </table>

        </div>
      </div>

    </div>
  );
};

export default AdminOrders;
