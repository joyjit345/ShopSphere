
import {
  X,
  Minus,
  Plus,
  Trash2,
  ShoppingBag
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function CartDrawer({ isOpen, onClose }) {
  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    subtotal
  } = useCart();

  const navigate = useNavigate();

  const formatPrice = (price) =>
    `₹${price.toLocaleString('en-IN')}`;

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <>
      {isOpen && (
        <div className="cart-overlay" onClick={onClose}></div>
      )}

      <aside className={`cart-drawer ${isOpen ? 'open' : ''}`}>

        <div className="cart-header">
          <div>
            <span className="section-label">YOUR SELECTION</span>
            <h2>Shopping Bag</h2>
          </div>

          <button
            className="cart-close"
            onClick={onClose}
            aria-label="Close cart"
          >
            <X size={22} />
          </button>
        </div>

        <div className="cart-items">

          {cartItems.length === 0 ? (
            <div className="empty-cart">
              <ShoppingBag size={45} />
              <h3>Your bag is empty</h3>
              <p>Discover something you love.</p>

              <button onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div className="cart-item" key={item.id}>

                <img src={item.image} alt={item.name} />

                <div className="cart-item-info">
                  <span>{item.category}</span>
                  <h3>{item.name}</h3>
                  <strong>{formatPrice(item.price)}</strong>

                  <div className="quantity-control">
                    <button
                      onClick={() => decreaseQuantity(item.id)}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={14} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() => increaseQuantity(item.id)}
                      aria-label="Increase quantity"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <button
                  className="remove-item"
                  onClick={() => removeFromCart(item.id)}
                  aria-label="Remove product"
                >
                  <Trash2 size={17} />
                </button>

              </div>
            ))
          )}

        </div>

        {cartItems.length > 0 && (
          <div className="cart-footer">

            <div className="cart-subtotal">
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            <p>Shipping and taxes calculated at checkout.</p>

            <button
              className="checkout-btn"
              onClick={handleCheckout}
            >
              Proceed to Checkout
            </button>

            <button
              className="continue-shopping"
              onClick={onClose}
            >
              Continue Shopping
            </button>

          </div>
        )}

      </aside>
    </>
  );
}

export default CartDrawer;
