
import { useState, useEffect } from 'react';

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate
} from 'react-router-dom';

// Components
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Categories from './components/Categories';
import Products from './components/Products';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';

// Customer Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Account from './pages/Account';
import Checkout from './pages/Checkout';
import MyOrders from './pages/MyOrders';
import OrderDetails from './pages/OrderDetails';

// Admin Pages
import AdminLayout from './admin/AdminLayout';
import AdminDashboard from './admin/AdminDashboard';
import AdminProducts from './admin/AdminProducts';
import AdminOrders from './admin/AdminOrders';
import AdminCustomers from './admin/AdminCustomers';

// Context
import { CartProvider, useCart } from './context/CartContext';
import { AuthProvider, useAuth } from './context/AuthContext';


// ==========================================
// THEME STORAGE KEY
// ==========================================

const THEME_STORAGE_KEY = 'shopsphere_theme';


// ==========================================
// HOME PAGE
// ==========================================

function HomePage({ theme, onToggleTheme }) {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const { addToCart } = useCart();
  const { user, isAuthenticated } = useAuth();

  const navigate = useNavigate();

  // Add product to cart
  const handleAddToCart = (product) => {
    addToCart(product);
    setIsCartOpen(true);
  };

  return (
    <main>
      {/* NAVBAR */}

      <Navbar
        onOpenCart={() => setIsCartOpen(true)}
        theme={theme}
        onToggleTheme={onToggleTheme}
      />


      {/* =====================================
          ADMIN DASHBOARD ACCESS
      ===================================== */}

      {isAuthenticated && user?.role === 'admin' && (
        <section className="admin-welcome-banner">

          <div className="admin-welcome-content">

            <h2>
              Welcome, Administrator!
            </h2>

            <p>
              Manage your ShopSphere store from the admin dashboard.
            </p>

          </div>

          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="admin-dashboard-link"
          >
            Go to Admin Dashboard
            <span>→</span>
          </button>

        </section>
      )}


      {/* HERO SECTION */}

      <Hero />


      {/* CATEGORIES */}

      <Categories
        onSelectCategory={setSelectedCategory}
      />


      {/* PRODUCTS */}

      <Products
        onAddToCart={handleAddToCart}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />


      {/* CART DRAWER */}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />


      {/* FOOTER */}

      <Footer />

    </main>
  );
}


// ==========================================
// AUTHENTICATION PROTECTED ROUTE
// ==========================================

function ProtectedRoute({ children }) {
  const { isAuthenticated, checkingAuth } = useAuth();

  if (checkingAuth) {
    return (
      <div className="loading-screen">
        <p>Checking authentication...</p>
      </div>
    );
  }

  return isAuthenticated
    ? children
    : <Navigate to="/login" replace />;
}


// ==========================================
// ADMIN ONLY PROTECTED ROUTE
// ==========================================

function AdminRoute({ children }) {
  const {
    user,
    isAuthenticated,
    checkingAuth
  } = useAuth();

  if (checkingAuth) {
    return (
      <div className="loading-screen">
        <p>Verifying administrator access...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}


// ==========================================
// MAIN APP
// ==========================================

function App() {

  // Load previously selected theme
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

    return savedTheme === 'dark' ? 'dark' : 'light';
  });


  // Apply theme globally and save preference
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);

    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);


  // Toggle between light and dark themes
  const handleToggleTheme = () => {
    setTheme((currentTheme) =>
      currentTheme === 'light' ? 'dark' : 'light'
    );
  };


  return (
    <BrowserRouter>

      <AuthProvider>
        <CartProvider>

          <Routes>

            {/* HOME PAGE */}

            <Route
              path="/"
              element={
                <HomePage
                  theme={theme}
                  onToggleTheme={handleToggleTheme}
                />
              }
            />


            {/* AUTHENTICATION */}

            <Route
              path="/login"
              element={<Login />}
            />

            <Route
              path="/register"
              element={<Register />}
            />


            {/* CUSTOMER ACCOUNT */}

            <Route
              path="/account"
              element={
                <ProtectedRoute>
                  <Account />
                </ProtectedRoute>
              }
            />


            {/* CUSTOMER ORDERS */}

            <Route
              path="/my-orders"
              element={
                <ProtectedRoute>
                  <MyOrders />
                </ProtectedRoute>
              }
            />

            <Route
              path="/order/:id"
              element={
                <ProtectedRoute>
                  <OrderDetails />
                </ProtectedRoute>
              }
            />


            {/* CHECKOUT */}

            <Route
              path="/checkout"
              element={<Checkout />}
            />


            {/* ADMIN PANEL */}

            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >

              <Route
                index
                element={<AdminDashboard />}
              />

              <Route
                path="products"
                element={<AdminProducts />}
              />

              <Route
                path="orders"
                element={<AdminOrders />}
              />

              <Route
                path="customers"
                element={<AdminCustomers />}
              />

            </Route>


            {/* UNKNOWN ROUTES */}

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Routes>

        </CartProvider>
      </AuthProvider>

    </BrowserRouter>
  );
}

export default App;
