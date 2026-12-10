
import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Users,
  UserCheck,
  UserX,
  ShoppingBag,
  RefreshCw,
} from 'lucide-react';

import API from '../services/api';

const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price || 0);

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // FETCH CUSTOMERS
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await API.get('/admin/customers');

      setCustomers(response.data.customers || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load customers. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // SEARCH FILTER
  const filteredCustomers = useMemo(() => {
    const query = search.toLowerCase().trim();

    return customers.filter(
      (customer) =>
        customer.name?.toLowerCase().includes(query) ||
        customer.email?.toLowerCase().includes(query)
    );
  }, [customers, search]);

  // CUSTOMER STATISTICS
  const activeCustomers = customers.filter(
    (customer) => customer.isActive !== false
  ).length;

  const inactiveCustomers = customers.length - activeCustomers;

  const totalSpent = customers.reduce(
    (sum, customer) => sum + (customer.totalSpent || 0),
    0
  );

  const stats = [
    {
      title: 'Total Customers',
      value: customers.length,
      icon: Users,
    },
    {
      title: 'Active Customers',
      value: activeCustomers,
      icon: UserCheck,
    },
    {
      title: 'Inactive Customers',
      value: inactiveCustomers,
      icon: UserX,
    },
    {
      title: 'Total Customer Spend',
      value: formatPrice(totalSpent),
      icon: ShoppingBag,
    },
  ];

  return (
    <div className="admin-customers">

      {/* PAGE HEADER */}
      <div className="customers-header">
        <div>
          <p className="customers-eyebrow">
            ShopSphere Management
          </p>

          <h1 className="customers-title">
            Customers
          </h1>

          <p className="customers-description">
            Manage and monitor your registered customers.
          </p>
        </div>

        <button
          onClick={fetchCustomers}
          disabled={loading}
          className="customers-refresh"
        >
          <RefreshCw
            size={16}
            className={loading ? 'customers-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* STATISTICS */}
      <div className="customers-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="customer-stat-card"
            >
              <div className="customer-stat-top">
                <p className="customer-stat-label">
                  {stat.title}
                </p>

                <div className="customer-stat-icon">
                  <Icon size={20} />
                </div>
              </div>

              <h2 className="customer-stat-value">
                {stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* CUSTOMER DIRECTORY AND SEARCH */}
      <div className="customers-search-panel">
        <div>
          <h2 className="customers-section-title">
            Customer Directory
          </h2>

          <p className="customers-count">
            {filteredCustomers.length}{' '}
            {filteredCustomers.length === 1 ? 'customer' : 'customers'} found
          </p>
        </div>

        <div className="customers-search-box">
          <Search
            size={18}
            className="customers-search-icon"
          />

          <input
            type="text"
            placeholder="Search name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="customers-search-input"
          />
        </div>
      </div>

      {/* CUSTOMER TABLE */}
      <div className="customers-table-container">

        {loading ? (
          <div className="customers-message">
            Loading customers...
          </div>
        ) : error ? (
          <div className="customers-message">
            <p className="customers-error">{error}</p>

            <button
              onClick={fetchCustomers}
              className="customers-retry"
            >
              Try Again
            </button>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="customers-message">
            <Users
              size={35}
              style={{ margin: '0 auto', color: '#c5b8a5' }}
            />

            <h3>No customers found</h3>

            <p>
              {search
                ? 'Try another search term.'
                : 'No registered customers are available yet.'}
            </p>
          </div>
        ) : (
          <div className="customers-table-scroll">
            <table className="customers-table">

              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Status</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Joined</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer._id}>

                    {/* CUSTOMER DETAILS */}
                    <td>
                      <div className="customer-profile">
                        <div className="customer-avatar">
                          {customer.name?.charAt(0)?.toUpperCase() || 'C'}
                        </div>

                        <div>
                          <p className="customer-name">
                            {customer.name}
                          </p>

                          <p className="customer-email">
                            {customer.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* ACCOUNT STATUS */}
                    <td>
                      <span
                        className={`customer-status ${
                          customer.isActive === false
                            ? 'inactive'
                            : 'active'
                        }`}
                      >
                        {customer.isActive === false
                          ? 'Inactive'
                          : 'Active'}
                      </span>
                    </td>

                    {/* TOTAL ORDERS */}
                    <td>
                      {customer.totalOrders || 0}
                    </td>

                    {/* TOTAL SPENT */}
                    <td className="customer-spent">
                      {formatPrice(customer.totalSpent)}
                    </td>

                    {/* JOINED DATE */}
                    <td>
                      {customer.createdAt
                        ? new Date(customer.createdAt).toLocaleDateString(
                            'en-IN'
                          )
                        : '—'}
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default AdminCustomers;
