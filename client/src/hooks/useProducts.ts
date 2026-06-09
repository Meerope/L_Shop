import { useState, useEffect } from 'react';
import { Product } from '../types';

/**
 * Custom hook to load products catalog from the backend API.
 * Keeps loading status, error messages, and exposes a refresh callback.
 * 
 * @returns {Object} Loading state, error details, catalog array and refreshProducts trigger.
 */
export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetches products list from /api/products backend endpoint.
   */
  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      if (!res.ok) throw new Error('Не удалось загрузить товары');
      const data = await res.json();
      setProducts(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Неизвестная ошибка загрузки');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return { products, loading, error, refreshProducts: fetchProducts };
};
