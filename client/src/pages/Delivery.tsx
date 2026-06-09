import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate } from 'react-router-dom';

const Delivery: React.FC = () => {
  const { user } = useAuth();
  const { items, totalAmount, clearCart } = useCart();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    address: '',
    phone: user?.phone || '',
    email: user?.email || '',
    paymentMethod: 'cash' as 'card' | 'cash',
    cardNumber: '',
    cardExpiry: '',
    cvv: ''
  });

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/register');
    }
  }, [user, navigate]);

  if (items.length === 0 && !success) {
    return (
      <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
        <h2>{t('delivery.empty')}</h2>
        <button className="btn-primary" onClick={() => navigate('/')} style={{ width: 'auto', marginTop: '1rem', padding: '0.8rem 2rem' }}>{t('delivery.to_home')}</button>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch('/api/delivery/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: formData.address,
          phone: formData.phone,
          email: formData.email,
          paymentMethod: formData.paymentMethod,
          paymentDetails: formData.paymentMethod === 'card' ? {
            cardNumber: formData.cardNumber,
            cardExpiry: formData.cardExpiry,
            cvv: formData.cvv
          } : undefined
        })
      });
      
      if (res.ok) {
        setSuccess(true);
        clearCart();
      } else {
        const data = await res.json();
        throw new Error(data.message || 'Ошибка оформления заказа');
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Произошла непредвиденная ошибка');
      }
    }
  };

  if (success) {
    return (
      <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
        <h2>{t('delivery.success_title')}</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>{t('delivery.success_desc')}</p>
        <button className="btn-primary" onClick={() => navigate('/')} style={{ width: 'auto', padding: '0.8rem 3rem' }}>{t('delivery.to_home')}</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>{t('delivery.title')}</h1>
      {error && <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>{error}</div>}
      
      <form onSubmit={handleSubmit} data-delivery="true" className="delivery-form">
        <div className="form-group">
          <label>{t('delivery.address')}</label>
          <input 
            type="text" 
            name="address" 
            placeholder="Улица, дом, квартира" 
            value={formData.address} 
            onChange={handleChange} 
            required 
            data-delivery-address="true"
          />
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>{t('delivery.phone')}</label>
            <input 
              type="tel" 
              name="phone" 
              placeholder="+375 (__) ___-__-__" 
              value={formData.phone} 
              onChange={handleChange} 
              required 
              data-delivery-phone="true"
            />
          </div>
          
          <div className="form-group">
            <label>{t('delivery.email')}</label>
            <input 
              type="email" 
              name="email" 
              placeholder="example@mail.com" 
              value={formData.email} 
              onChange={handleChange} 
              required 
              data-delivery-email="true"
            />
          </div>
        </div>
        
        <div className="form-group">
          <label>{t('delivery.payment')}</label>
          <select 
            name="paymentMethod" 
            value={formData.paymentMethod} 
            onChange={handleChange}
          >
            <option value="cash">{t('delivery.cash')}</option>
            <option value="card">{t('delivery.card')}</option>
          </select>
        </div>
        
        {formData.paymentMethod === 'card' && (
          <div style={{ border: '1px solid var(--border-color)', padding: '1rem', borderRadius: '4px', background: '#fafafa', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h4 style={{ margin: 0 }}>{t('delivery.card_details')}</h4>
            <div className="form-group">
              <input 
                type="text" 
                name="cardNumber" 
                placeholder={t('delivery.card_number')} 
                value={formData.cardNumber} 
                onChange={handleChange} 
                required 
                data-delivery-card-number="true"
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <input 
                type="text" 
                name="cardExpiry" 
                placeholder={t('delivery.card_expiry')} 
                value={formData.cardExpiry} 
                onChange={handleChange} 
                required 
                data-delivery-card-expiry="true"
              />
              <input 
                type="text" 
                name="cvv" 
                placeholder={t('delivery.cvv')} 
                value={formData.cvv} 
                onChange={handleChange} 
                required 
                data-delivery-card-cvv="true"
              />
            </div>
          </div>
        )}
        
        <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{t('delivery.amount')}</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>${totalAmount.toFixed(2)}</div>
          </div>
          <button type="submit" className="btn-primary" style={{ width: 'auto', padding: '0.8rem 2.5rem' }}>{t('delivery.confirm')}</button>
        </div>
      </form>
    </div>
  );
};

export default Delivery;
