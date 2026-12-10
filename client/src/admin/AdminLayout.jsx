
import { useState } from 'react';
import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Store,
  LogOut,
  Menu,
  X,
  ChevronRight,
  PanelLeftClose
} from 'lucide-react';

function AdminLayout() {
  const { user, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    {
      name: 'Dashboard',
      path: '/admin',
      icon: LayoutDashboard
    },
    {
      name: 'Products',
      path: '/admin/products',
      icon: Package
    },
    {
      name: 'Orders',
      path: '/admin/orders',
      icon: ShoppingBag
    },
    {
      name: 'Customers',
      path: '/admin/customers',
      icon: Users
    }
  ];

  const currentPage =
    navigation.find((item) =>
      item.path === '/admin'
        ? location.pathname === '/admin'
        : location.pathname.startsWith(item.path)
    )?.name || 'Administration';

  const handleLogout = () => {
    logout();
    setSidebarOpen(false);
    navigate('/login');
  };

  const handleViewStore = () => {
    setSidebarOpen(false);
    navigate('/');
  };

  return (
    <div className="admin-layout">

      {/* Mobile Overlay */}

      {sidebarOpen && (
        <div
          className="admin-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}

      <aside
        className={`admin-sidebar ${
          sidebarOpen ? 'open' : ''
        }`}
      >

        {/* Brand */}

        <div className="admin-brand">

          <div className="admin-brand-icon">
            <Store size={23} />
          </div>

          <div className="admin-brand-text">
            <h2>ShopSphere</h2>
            <span>ADMIN PANEL</span>
          </div>

          <button
            type="button"
            className="admin-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>

        </div>

        {/* Navigation */}

        <div className="admin-sidebar-label">
          MANAGEMENT
        </div>

        <nav className="admin-navigation">

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/admin'}
                className={({ isActive }) =>
                  `admin-nav-link ${
                    isActive ? 'active' : ''
                  }`
                }
                onClick={() => setSidebarOpen(false)}
              >

                <Icon size={19} strokeWidth={1.8} />

                <span>{item.name}</span>

                <ChevronRight
                  size={15}
                  className="admin-nav-arrow"
                />

              </NavLink>
            );
          })}

        </nav>

        {/* Sidebar Bottom */}

        <div className="admin-sidebar-bottom">

          <div className="admin-sidebar-divider" />

          {/* Admin Profile */}

          <div className="admin-user-card">

            <div className="admin-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>

            <div className="admin-user-info">
              <strong>
                {user?.name || 'Administrator'}
              </strong>

              <span>Administrator</span>
            </div>

          </div>

          {/* Logout */}

          <button
            type="button"
            className="admin-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

          {/* View Store */}

          <button
            type="button"
            className="admin-store-link"
            onClick={handleViewStore}
          >
            <Store size={17} />
            <span>View Store</span>
          </button>

        </div>

      </aside>

      {/* Main Content */}

      <main className="admin-main">

        {/* Topbar */}

        <header className="admin-topbar">

          <button
            type="button"
            className="admin-menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu size={22} />
          </button>

          {/* Breadcrumb */}

          <div className="admin-breadcrumb">

            <span>ShopSphere</span>

            <ChevronRight size={15} />

            <strong>{currentPage}</strong>

          </div>

          {/* Topbar Right */}

          <div className="admin-topbar-right">

            <div className="admin-status-dot" />

            <span>Store Active</span>

          </div>

        </header>

        {/* Page Content */}

        <div className="admin-content">
          <Outlet />
        </div>

      </main>

    </div>
  );
}

export default AdminLayout;
