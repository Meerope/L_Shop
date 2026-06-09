import React from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Link, useNavigate } from 'react-router-dom';

const Cart: React.FC = () => {
  const { items, addToCart, removeFromCart, deleteFromCart, totalAmount, loading } = useCart();
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Загрузка корзины...</div>;
  
  if (items.length === 0) {
    return (
      <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '1rem' }}>{t('cart.empty')}</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>{t('cart.empty_desc')}</p>
        <Link to="/" className="btn-primary" style={{ textDecoration: 'none', padding: '0.8rem 2rem' }}>{t('cart.go_shop')}</Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '1.5rem' }}>{t('cart.title')}</h1>
      
      <div className="cart-list">
        {items.map(item => (
          <div key={item.product.id} className="cart-item">
            <div className="cart-item-info">
              <img src={item.product.image} alt={item.product.title} />
              <div>
                <h4 data-title="basket" style={{ margin: '0 0 0.4rem 0', fontSize: '1rem' }}>{item.product.title}</h4>
                <div data-price="basket" style={{ fontWeight: 700, fontSize: '1.1rem' }}>${item.product.price.toFixed(2)}</div>
              </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div className="quantity-controls">
                <button onClick={() => removeFromCart(item.product.id)}>−</button>
                <span style={{ minWidth: '20px', textAlign: 'center', fontWeight: 'bold' }}>{item.count}</span>
                <button onClick={() => addToCart(item.product)}>+</button>
              </div>
              
              <div style={{ minWidth: '100px', textAlign: 'right' }}>
                <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                  ${(item.product.price * item.count).toFixed(2)}
                </div>
                <button 
                  onClick={() => deleteFromCart(item.product.id)}
                  style={{ color: '#dc3545', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', marginTop: '0.3rem', padding: 0 }}
                >
                  {t('cart.remove')}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ 
        marginTop: '2rem', 
        background: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px', 
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{t('cart.total')}</span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>${totalAmount.toFixed(2)}</div>
        </div>
        <button 
          className="btn-primary"
          onClick={() => navigate(user ? '/delivery' : '/register')}
          style={{ width: 'auto', padding: '0.8rem 2.5rem' }}
        >
          {user ? t('cart.checkout') : t('cart.login_checkout')}
        </button>
      </div>
    </div>
  );
};

export default Cart;
