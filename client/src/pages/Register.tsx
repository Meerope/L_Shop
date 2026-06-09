import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate } from 'react-router-dom';

const Register: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    login: '',
    password: '',
    name: '',
    email: '',
    phone: ''
  });
  const [error, setError] = useState<string | null>(null);
  const { login, register } = useAuth();
  const { t, locale } = useLanguage();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (isLogin) {
        await login({ login: formData.login, password: formData.password });
      } else {
        await register(formData);
      }
      navigate('/');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(locale === 'ru' ? 'Произошла непредвиденная ошибка' : 'An unexpected error occurred');
      }
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '3rem auto', padding: '2rem', background: 'white', borderRadius: '8px', boxShadow: 'var(--shadow)', border: '1px solid var(--border-color)' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>{isLogin ? t('auth.login') : t('auth.register')}</h2>
      
      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} data-registration={!isLogin ? "true" : undefined} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="form-group">
          <label>{t('auth.login_label')}</label>
          <input 
            type="text" 
            name="login" 
            placeholder={locale === 'ru' ? 'Ваш логин' : 'Your username'} 
            value={formData.login} 
            onChange={handleChange} 
            required 
          />
        </div>
        
        <div className="form-group">
          <label>{t('auth.password_label')}</label>
          <input 
            type="password" 
            name="password" 
            placeholder="••••••••" 
            value={formData.password} 
            onChange={handleChange} 
            required 
          />
        </div>
        
        {!isLogin && (
          <>
            <div className="form-group">
              <label>{t('auth.name_label')}</label>
              <input 
                type="text" 
                name="name" 
                placeholder={locale === 'ru' ? 'Иван Иванов' : 'John Doe'} 
                value={formData.name} 
                onChange={handleChange} 
                required 
              />
            </div>
            <div className="form-group">
              <label>{t('auth.email_label')}</label>
              <input 
                type="email" 
                name="email" 
                placeholder="example@mail.com" 
                value={formData.email} 
                onChange={handleChange} 
                required 
              />
            </div>
            <div className="form-group">
              <label>{t('auth.phone_label')}</label>
              <input 
                type="tel" 
                name="phone" 
                placeholder="+375 (__) ___-__-__" 
                value={formData.phone} 
                onChange={handleChange} 
                required 
              />
            </div>
          </>
        )}
        
        <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem' }}>
          {isLogin ? t('auth.login') : t('auth.register')}
        </button>
      </form>
      
      <div style={{ marginTop: '1.5rem', textAlign: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
        <button 
          onClick={() => setIsLogin(!isLogin)} 
          style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' }}
        >
          {isLogin ? t('auth.to_register') : t('auth.to_login')}
        </button>
      </div>
    </div>
  );
};

export default Register;
