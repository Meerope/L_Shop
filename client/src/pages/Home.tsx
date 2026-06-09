import React, { useState, useEffect } from 'react';
import { useProducts } from '../hooks/useProducts';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { Product } from '../types';

const Home: React.FC = () => {
  const { products, loading, error, refreshProducts } = useProducts();
  const { user, refreshUser } = useAuth();
  const { items, addToCart, removeFromCart } = useCart();
  const { t } = useLanguage();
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
    addToCart(product);
  };

  const handleLikeClick = async (productId: string) => {
    if (!user) {
      navigate('/register');
      return;
    }
    try {
      const res = await fetch(`/api/products/${productId}/like`, {
        method: 'POST'
      });
      if (res.ok) {
        await refreshUser();
        await refreshProducts();
      }
    } catch (err) {
      console.error('Failed to like product:', err);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Загрузка каталога товаров...</div>;
  if (error) return <div className="alert alert-danger" style={{ margin: '2rem' }}>Ошибка: {error}</div>;

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  const getProductCount = (productId: string): number => {
    const item = items.find(i => i.product.id === productId);
    return item ? item.count : 0;
  };

  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem' }}>{t('catalog.title')}</h1>
      
      <div className="filters">
        <input 
          type="text" 
          placeholder={t('catalog.search')} 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: '1 1 250px' }}
        />
        
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map(c => (
            <option key={c} value={c}>{c === 'All' ? t('catalog.all') : c}</option>
          ))}
        </select>

        <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
          <option value="none">{t('catalog.sort.none')}</option>
          <option value="asc">{t('catalog.sort.asc')}</option>
          <option value="desc">{t('catalog.sort.desc')}</option>
        </select>

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 500 }}>
          <input 
            type="checkbox" 
            checked={showAvailableOnly} 
            onChange={(e) => setShowAvailableOnly(e.target.checked)} 
          />
          {t('catalog.available')}
        </label>
      </div>

      <div className="product-grid">
        {filteredProducts.map(product => {
          const count = getProductCount(product.id);
          const isLiked = !!(
            user &&
            product.tags &&
            user.recommendedTags &&
            product.tags.some(t =>
              user.recommendedTags?.some(rt => {
                if (rt.tag !== t) return false;
                const now = new Date().getTime();
                const likedTime = new Date(rt.likedAt).getTime();
                return (now - likedTime) < 3 * 24 * 60 * 60 * 1000;
              })
            )
          );
          
          return (
            <div key={product.id} className="product-card">
              {product.isRecommended && (
                <span className="recommended-badge">{t('catalog.recommended')}</span>
              )}
              <button
                className={`like-button ${isLiked ? 'liked' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleLikeClick(product.id);
                }}
                title={t('catalog.like')}
              >
                ❤
              </button>
              <img src={product.image} alt={product.title} />
              <h3 data-title={product.title}>{product.title}</h3>
              <p>{product.description}</p>
              <div className="price" data-price={product.price}>${product.price.toFixed(2)}</div>
              
              {!product.available ? (
                <button className="btn-primary" disabled style={{ backgroundColor: '#ccc', cursor: 'not-allowed' }}>
                  {t('catalog.out_of_stock')}
                </button>
              ) : count > 0 ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                  <div className="quantity-controls" style={{ width: '100%', justifyContent: 'space-between' }}>
                    <button onClick={() => removeFromCart(product.id)}>−</button>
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
                  {t('catalog.add_to_cart')}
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
