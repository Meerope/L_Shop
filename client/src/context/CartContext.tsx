import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { BasketProduct, Product } from '../types';
import { useAuth } from './AuthContext';

interface CartContextType {
  items: BasketProduct[];
  loading: boolean;
  addToCart: (product: Product) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  deleteFromCart: (productId: string) => Promise<void>;
  clearCart: () => void;
  totalAmount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

/**
 * Cart Context Provider component.
 * Retrieves the user's cart from the backend, manages additions/deletions,
 * and tracks the order subtotal.
 * 
 * @param {Object} props - React props.
 * @param {ReactNode} props.children - Child React nodes.
 * @returns {JSX.Element} Cart provider component.
 */
export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<BasketProduct[]>([]);
  const [loading, setLoading] = useState(false);

  /**
   * Fetches the cart items from backend.
   */
  const fetchCart = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/basket');
      if (res.ok) {
        const data = await res.json();
        setItems(data || []);
      }
    } catch (err) {
      console.error('Failed to fetch cart', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setItems([]);
    }
  }, [user]);

  /**
   * Adds an item to the cart, sending an API call to the backend.
   * 
   * @param {Product} product - Product to add.
   */
  const addToCart = async (product: Product) => {
    if (!user) return;
    try {
      const res = await fetch('/api/basket/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id })
      });
      if (res.ok) {
        const data = await res.json();
        setItems(data || []);
      }
    } catch (err) {
      console.error('Failed to add to cart', err);
    }
  };

  /**
   * Decrements the quantity of an item in the cart.
   * 
   * @param {string} productId - The ID of the product.
   */
  const removeFromCart = async (productId: string) => {
    try {
      const res = await fetch('/api/basket/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId })
      });
      if (res.ok) {
        const data = await res.json();
        setItems(data || []);
      }
    } catch (err) {
      console.error('Failed to remove from cart', err);
    }
  };

  /**
   * Completely deletes a product item from the cart.
   * 
   * @param {string} productId - The ID of the product.
   */
  const deleteFromCart = async (productId: string) => {
    try {
      const res = await fetch('/api/basket/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId })
      });
      if (res.ok) {
        const data = await res.json();
        setItems(data || []);
      }
    } catch (err) {
      console.error('Failed to delete from cart', err);
    }
  };

  /**
   * Resets local cart items array to empty.
   */
  const clearCart = () => setItems([]);

  const totalAmount = items.reduce((sum, item) => sum + (item.product.price * item.count), 0);

  return (
    <CartContext.Provider value={{ items, loading, addToCart, removeFromCart, deleteFromCart, clearCart, totalAmount }}>
      {children}
    </CartContext.Provider>
  );
};

/**
 * Custom hook to consume the CartContext state and operations.
 * Must be used inside a CartProvider.
 * 
 * @returns {CartContextType} Cart state and operations.
 */
export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
