import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const { items } = useCart();

  const cartItemsCount = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <header>
      <div className="header-container">
        <Link to="/" className="logo">L-Shop</Link>
        <nav>
          <Link to="/">Товары</Link>
          <Link to="/cart" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <span>Корзина</span>
            {cartItemsCount > 0 && (
              <span style={{ 
                background: '#dc3545', 
                color: 'white', 
                borderRadius: '10px', 
                padding: '2px 6px', 
                fontSize: '0.75rem',
                fontWeight: 'bold',
                display: 'inline-block'
              }}>
                {cartItemsCount}
              </span>
            )}
          </Link>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: '0.5rem' }}>
              <span style={{ fontWeight: 600 }}>{user.name}</span>
              <button 
                onClick={logout} 
                style={{ 
                  background: 'none', 
                  border: '1px solid var(--border-color)', 
                  padding: '0.3rem 0.8rem', 
                  borderRadius: '4px', 
                  cursor: 'pointer',
                  fontSize: '0.9rem' 
                }}
              >
                Выйти
              </button>
            </div>
          ) : (
            <Link 
              to="/register" 
              style={{ 
                marginLeft: '0.5rem', 
                background: 'var(--primary-color)', 
                color: 'white', 
                padding: '0.4rem 1rem', 
                borderRadius: '4px' 
              }}
            >
              Войти
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
