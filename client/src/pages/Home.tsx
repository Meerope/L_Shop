import React, { useState, useEffect } from 'react';
import { useProducts } from '../hooks/useProducts';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Product } from '../types';

const Home: React.FC = () => {
  const { products, loading, error } = useProducts();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');
  const [sortOrder, setSortOrder] = useState('none'); // 'none', 'asc', 'desc'
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);

  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);

  // Apply filters and sorting client-side for immediate reaction
  useEffect(() => {
    let result = [...products];

    // Search by title or description
    if (searchTerm) {
      result = result.filter(p =>
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (category !== 'All') {
      result = result.filter(p => p.category === category);
    }

    // Availability filter
    if (showAvailableOnly) {
      result = result.filter(p => p.available);
    }

    // Sort by price
    if (sortOrder === 'asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOrder === 'desc') {
      result.sort((a, b) => b.price - a.price);
    }

    setFilteredProducts(result);
  }, [products, searchTerm, category, sortOrder, showAvailableOnly]);

  const handleAddToCartClick = (product: Product) => {
    if (!user) {
      navigate('/register');
      return;
    }
    // Cart Context will be linked here in the next commit
    // For now, check if global CartContext trigger is available
    const win = window as any;
    if (win.addToCart) {
      win.addToCart(product);
    } else {
      alert(`Товар "${product.title}" добавлен! (Будет связано с контекстом в следующем коммите)`);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Загрузка каталога товаров...</div>;
  if (error) return <div className="alert alert-danger" style={{ margin: '2rem' }}>Ошибка: {error}</div>;

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  // Helper to get count of items (stub until CartContext is implemented in next commit)
  const getProductCount = (productId: string): number => {
    const win = window as any;
    if (win.getCartItems) {
      const items = win.getCartItems();
      const match = items.find((i: any) => i.product.id === productId);
      return match ? match.count : 0;
    }
    return 0;
  };

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>Каталог товаров</h1>
      
      <div className="filters">
        <input 
          type="text" 
          placeholder="Поиск товаров..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: '1 1 250px' }}
        />
        
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map(c => (
            <option key={c} value={c}>{c === 'All' ? 'Все категории' : c}</option>
          ))}
        </select>

        <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
          <option value="none">Без сортировки</option>
          <option value="asc">Цена: по возрастанию</option>
          <option value="desc">Цена: по убыванию</option>
        </select>

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 500 }}>
          <input 
            type="checkbox" 
            checked={showAvailableOnly} 
            onChange={(e) => setShowAvailableOnly(e.target.checked)} 
          />
          В наличии
        </label>
      </div>

      <div className="product-grid">
        {filteredProducts.map(product => {
          const count = getProductCount(product.id);
          
          return (
            <div key={product.id} className="product-card">
              <img src={product.image} alt={product.title} />
              <h3 data-title={product.title}>{product.title}</h3>
              <p>{product.description}</p>
              <div className="price" data-price={product.price}>${product.price.toFixed(2)}</div>
              
              {!product.available ? (
                <button className="btn-primary" disabled style={{ backgroundColor: '#ccc', cursor: 'not-allowed' }}>
                  Нет в наличии
                </button>
              ) : count > 0 ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                  <div className="quantity-controls" style={{ width: '100%', justifyContent: 'space-between' }}>
                    <button onClick={() => {
                      const win = window as any;
                      if (win.removeFromCart) win.removeFromCart(product.id);
                    }}>−</button>
                    <span>{count} шт.</span>
                    <button onClick={() => handleAddToCartClick(product)}>+</button>
                  </div>
                </div>
              ) : (
                <button 
                  className="btn-primary" 
                  onClick={() => handleAddToCartClick(product)}
                  style={{ marginTop: 'auto' }}
                >
                  В корзину
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Home;
