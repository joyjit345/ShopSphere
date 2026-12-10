
import { useEffect, useState } from 'react';
import API from '../services/api';
import {
  IndianRupee,
  ShoppingBag,
  Package,
  Users,
  TrendingUp,
  Clock,
  ArrowUpRight,
  RefreshCw
} from 'lucide-react';

function AdminDashboard() {
  const [stats, setStats] = useState({
    revenue: 0,
    orders: 0,
    products: 0,
    customers: 0
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      const [ordersResponse, productsResponse] = await Promise.all([
        API.get('/orders'),
        API.get('/products')
      ]);

      const ordersData = ordersResponse.data;
      const productsData = productsResponse.data;

      const orders = Array.isArray(ordersData)
        ? ordersData
        : ordersData.orders || [];

      const products = Array.isArray(productsData)
        ? productsData
        : productsData.products || [];

      const paidOrders = orders.filter(
        order => order.paymentStatus === 'Paid'
      );

      const revenue = paidOrders.reduce(
        (total, order) => total + Number(order.totalPrice || 0),
        0
      );

      const customers = new Set(
        orders
          .map(order => order.user?._id || order.user)
          .filter(Boolean)
          .map(id => String(id))
      );

      setStats({
        revenue,
        orders: orders.length,
        products: products.length,
        customers: customers.size
      });

      setRecentOrders(
        [...orders]
          .sort(
            (a, b) =>
              new Date(b.createdAt) - new Date(a.createdAt)
          )
          .slice(0, 5)
      );

    } catch (err) {
      console.error('Dashboard error:', err);
      setError(
        err.response?.data?.message ||
        'Unable to load dashboard data. Check your admin API access.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const cards = [
    {
      title: 'Total Revenue',
      value: `₹${stats.revenue.toLocaleString('en-IN')}`,
      icon: IndianRupee,
      description: 'From paid orders'
    },
    {
      title: 'Total Orders',
      value: stats.orders,
      icon: ShoppingBag,
      description: 'All customer orders'
    },
    {
      title: 'Total Products',
      value: stats.products,
      icon: Package,
      description: 'Products in store'
    },
    {
      title: 'Customers',
      value: stats.customers,
      icon: Users,
      description: 'Unique customers with orders'
    }
  ];

  const formatDate = date =>
    date
      ? new Date(date).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        })
      : 'N/A';

  if (loading) {
    return (
      <div className="admin-loading">
        <RefreshCw className="admin-spin" size={28} />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">

      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's what's happening with your store.</p>
        </div>

        <button
          className="admin-refresh-button"
          onClick={fetchDashboardData}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="admin-error">
          {error}
        </div>
      )}

      <div className="admin-stats-grid">
        {cards.map((card, index) => {
          const Icon = card.icon;

          return (
            <div className="admin-stat-card" key={card.title}>
              <div className="admin-stat-top">
                <div className="admin-stat-icon">
                  <Icon size={21} />
                </div>
                <ArrowUpRight size={18} className="admin-stat-arrow" />
              </div>

              <span className="admin-stat-title">
                {card.title}
              </span>

              <h2>{card.value}</h2>

              <span className="admin-stat-description">
                {card.description}
              </span>
            </div>
          );
        })}
      </div>

      <section className="admin-recent-section">

        <div className="admin-section-heading">
          <div>
            <span className="admin-eyebrow">LATEST ACTIVITY</span>
            <h2>Recent Orders</h2>
          </div>

          <Clock size={20} />
        </div>

        {recentOrders.length === 0 ? (
          <div className="admin-empty">
            <ShoppingBag size={32} />
            <h3>No orders yet</h3>
            <p>Customer orders will appear here.</p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map(order => (
                  <tr key={order._id}>
                    <td>
                      #{order._id?.slice(-8).toUpperCase()}
                    </td>

                    <td>
                      {order.user?.name ||
                        order.shippingAddress?.fullName ||
                        'Customer'}
                    </td>

                    <td>{formatDate(order.createdAt)}</td>

                    <td>
                      ₹{Number(order.totalPrice || 0).toLocaleString('en-IN')}
                    </td>

                    <td>
                      <span className={`admin-badge ${
                        order.paymentStatus?.toLowerCase() === 'paid'
                          ? 'success'
                          : 'warning'
                      }`}>
                        {order.paymentStatus || 'Pending'}
                      </span>
                    </td>

                    <td>
                      <span className="admin-order-status">
                        {order.orderStatus || order.status || 'Processing'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </section>

    </div>
  );
}

export default AdminDashboard;
