import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const { locale, setLocale, t } = useLanguage();

  const cartItemsCount = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <header>
      <div className="header-container">
        <Link to="/" className="logo">L-Shop</Link>
        <nav>
          <Link to="/">{t('nav.products')}</Link>
          {user?.role === 'host' && (
            <Link to="/admin">{t('nav.admin')}</Link>
          )}
          <Link to="/cart" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <span>{t('nav.cart')}</span>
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
          
          <div style={{ display: 'flex', gap: '0.2rem', marginLeft: '0.5rem', borderLeft: '1px solid var(--border-color)', paddingLeft: '0.5rem' }}>
            <button 
              onClick={() => setLocale('ru')} 
              style={{ 
                background: 'none', 
                border: 'none', 
                cursor: 'pointer', 
                fontWeight: locale === 'ru' ? 'bold' : 'normal',
                color: locale === 'ru' ? 'var(--primary-color)' : 'var(--text-muted)',
                fontSize: '0.85rem',
                padding: '0.2rem 0.4rem'
              }}
            >
              RU
            </button>
            <span style={{ color: 'var(--border-color)' }}>|</span>
            <button 
              onClick={() => setLocale('en')} 
              style={{ 
                background: 'none', 
                border: 'none', 
                cursor: 'pointer', 
                fontWeight: locale === 'en' ? 'bold' : 'normal',
                color: locale === 'en' ? 'var(--primary-color)' : 'var(--text-muted)',
                fontSize: '0.85rem',
                padding: '0.2rem 0.4rem'
              }}
            >
              EN
            </button>
          </div>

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
                {t('nav.logout')}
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
              {t('nav.login')}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
