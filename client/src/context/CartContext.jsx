
import {
  createContext,
  useContext,
  useState,
  useEffect
} from 'react';

const CartContext = createContext();

// Load saved cart from localStorage
const getSavedCart = () => {
  try {
    const savedCart = localStorage.getItem('shopsphere_cart');

    return savedCart ? JSON.parse(savedCart) : [];

  } catch (error) {
    console.error('Unable to load saved cart:', error);
    return [];
  }
};

export function CartProvider({ children }) {

  // Initialize cart using saved data
  const [cartItems, setCartItems] = useState(getSavedCart);

  // Automatically save cart whenever it changes
  useEffect(() => {
    localStorage.setItem(
      'shopsphere_cart',
      JSON.stringify(cartItems)
    );
  }, [cartItems]);

  // Add a product to cart
  const addToCart = (product) => {
    setCartItems((previousItems) => {
      const existingItem = previousItems.find(
        (item) => item.id === product.id
      );

      if (existingItem) {
        return previousItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...previousItems,
        { ...product, quantity: 1 }
      ];
    });
  };

  // Increase quantity
  const increaseQuantity = (id) => {
    setCartItems((previousItems) =>
      previousItems.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  // Decrease quantity
  const decreaseQuantity = (id) => {
    setCartItems((previousItems) =>
      previousItems
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove product
  const removeFromCart = (id) => {
    setCartItems((previousItems) =>
      previousItems.filter((item) => item.id !== id)
    );
  };

  // Clear entire cart
  const clearCart = () => {
    setCartItems([]);
  };

  // Total number of individual items
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Calculate subtotal
  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const value = {
    cartItems,
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    cartCount,
    subtotal
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

// CUSTOM CART HOOK
export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }

  return context;
}
