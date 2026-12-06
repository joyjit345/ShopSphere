
import { useState } from 'react';
import {
  ShoppingBag,
  User,
  Menu,
  X,
  ArrowUpRight,
  LogOut,
  CircleUserRound
} from 'lucide-react';

import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

function Navbar({ onOpenCart }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const { cartCount } = useCart();
  const { user, isAuthenticated, logout } = useAuth();

  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="ss-navbar-wrapper">
      <nav className="ss-navbar">

        {/* LOGO */}
        <Link to="/" className="ss-brand">
          Shop<span>Sphere</span>
          <i>.</i>
        </Link>

        {/* DESKTOP PILL NAVIGATION */}
        <div className="ss-pill-nav">
          <Link to="/" className="ss-nav-link active">
            Home
          </Link>

          <a href="#categories" className="ss-nav-link">
            Categories
          </a>

          <a href="#products" className="ss-nav-link">
            Collections
          </a>

          <a href="#footer" className="ss-nav-link">
            About
          </a>
        </div>

        {/* DESKTOP ACTIONS */}
        <div className="ss-nav-actions">

          <button
            className="ss-cart-button"
            onClick={onOpenCart}
            aria-label="Open shopping cart"
          >
            <ShoppingBag size={18} />
            <span>Cart</span>
            <span className="ss-cart-count">{cartCount}</span>
          </button>

          {isAuthenticated ? (
            <div className="ss-account">

              <Link
                to="/account"
                className="ss-user-name"
                title="My Account"
              >
                <User size={16} />
                Hi, {user?.name?.split(' ')[0]}
              </Link>

              <Link
                to="/account"
                className="ss-account-link"
                title="My Account"
              >
                <CircleUserRound size={17} />
                My Account
              </Link>

              <button
                className="ss-logout-button"
                onClick={handleLogout}
                title="Logout"
                aria-label="Logout"
              >
                <LogOut size={17} />
              </button>

            </div>
          ) : (
            <Link to="/login" className="ss-login-button">
              <User size={17} />
              Login
            </Link>
          )}

          {/* SHOP NOW */}
          <a href="#products" className="ss-shop-button">
            Shop Now
            <ArrowUpRight size={16} />
          </a>

        </div>

        {/* MOBILE CART */}
        <button
          className="ss-mobile-cart"
          onClick={onOpenCart}
          aria-label="Open shopping cart"
        >
          <ShoppingBag size={20} />
          <span>{cartCount}</span>
        </button>

        {/* MOBILE MENU BUTTON */}
        <button
          className="ss-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

        {/* MOBILE MENU */}
        <div className={`ss-mobile-menu ${menuOpen ? 'open' : ''}`}>

          <Link to="/" onClick={closeMenu}>
            Home
          </Link>

          <a href="#categories" onClick={closeMenu}>
            Categories
          </a>

          <a href="#products" onClick={closeMenu}>
            Collections
          </a>

          <a href="#footer" onClick={closeMenu}>
            About
          </a>

          <div className="ss-mobile-divider" />

          {isAuthenticated ? (
            <>
              <span className="ss-mobile-user">
                Welcome, {user?.name}
              </span>

              <Link to="/account" onClick={closeMenu}>
                <CircleUserRound size={17} />
                My Account
              </Link>

              <button onClick={handleLogout}>
                <LogOut size={17} />
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" onClick={closeMenu}>
              <User size={17} />
              Login / Sign In
            </Link>
          )}

          <a
            href="#products"
            className="ss-mobile-shop"
            onClick={closeMenu}
          >
            Shop Now <ArrowUpRight size={16} />
          </a>

        </div>

      </nav>
    </header>
  );
}

export default Navbar;
