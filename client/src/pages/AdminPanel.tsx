import React, { useState } from 'react';
import { useProducts } from '../hooks/useProducts';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { Product } from '../types';

const AdminPanel: React.FC = () => {
  const { products, loading, error, refreshProducts } = useProducts();
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [currentProductId, setCurrentProductId] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [image, setImage] = useState('');
  const [available, setAvailable] = useState(true);
  const [tags, setTags] = useState('');
  
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Redirect if not a host user
  if (!user || user.role !== 'host') {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <h2>Доступ запрещен / Access Denied</h2>
        <button className="btn-primary" style={{ maxWidth: '200px', marginTop: '1rem' }} onClick={() => navigate('/')}>
          На главную / Go Home
        </button>
      </div>
    );
  }

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Загрузка каталога товаров...</div>;
  if (error) return <div className="alert alert-danger" style={{ margin: '2rem' }}>Ошибка: {error}</div>;

  const resetForm = () => {
    setTitle('');
    setPrice('');
    setDescription('');
    setCategory('');
    setImage('');
    setAvailable(true);
    setTags('');
    setIsEditing(false);
    setCurrentProductId(null);
    setSubmitError(null);
  };

  const handleEditClick = (product: Product) => {
    setCurrentProductId(product.id);
    setTitle(product.title);
    setPrice(product.price.toString());
    setDescription(product.description);
    setCategory(product.category);
    setImage(product.image);
    setAvailable(product.available);
    setTags(product.tags ? product.tags.join(', ') : '');
    setIsEditing(true);
    setSubmitError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteClick = async (productId: string) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот товар? Are you sure you want to delete this product?')) {
      return;
    }
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        refreshProducts();
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.message || 'Ошибка удаления / Failed to delete');
      }
    } catch (err) {
      console.error(err);
      alert('Ошибка соединения / Network error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!title || !price || !description || !category) {
      setSubmitError('Заполните обязательные поля / Please fill in all required fields');
      return;
    }

    const payload = {
      title,
      price: Number(price),
      description,
      category,
      image: image || undefined,
      available,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean)
    };

    const url = isEditing ? `/api/products/${currentProductId}` : '/api/products';
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        resetForm();
        refreshProducts();
      } else {
        const data = await res.json().catch(() => ({}));
        setSubmitError(data.message || 'Ошибка сохранения / Failed to save');
      }
    } catch (err) {
      console.error(err);
      setSubmitError('Ошибка соединения / Network error');
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1>{t('admin.title')}</h1>

      <form onSubmit={handleSubmit} className="delivery-form" style={{ marginBottom: '2.5rem' }}>
        <h2>{isEditing ? `${t('admin.edit')} #${currentProductId}` : t('admin.create')}</h2>
        
        {submitError && <div className="alert alert-danger">{submitError}</div>}

        <div className="form-group">
          <label>{t('admin.form.title')} *</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>

        <div className="form-group">
          <label>{t('admin.form.price')} *</label>
          <input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required />
        </div>

        <div className="form-group">
          <label>{t('admin.form.description')} *</label>
          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} required />
        </div>

        <div className="form-group">
          <label>{t('admin.form.category')} *</label>
          <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} required />
        </div>

        <div className="form-group">
          <label>{t('admin.form.image')}</label>
          <input type="text" placeholder="https://..." value={image} onChange={(e) => setImage(e.target.value)} />
        </div>

        <div className="form-group">
          <label>{t('admin.form.tags')}</label>
          <input type="text" placeholder="electronics, smart, apple" value={tags} onChange={(e) => setTags(e.target.value)} />
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600 }}>
          <input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)} />
          {t('admin.form.available')}
        </label>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
          <button type="submit" className="btn-primary">{t('admin.submit')}</button>
          <button type="button" className="btn-primary" style={{ backgroundColor: '#6c757d' }} onClick={resetForm}>
            {t('admin.cancel')}
          </button>
        </div>
      </form>

      <hr style={{ margin: '2rem 0', borderColor: 'var(--border-color)' }} />

      <h2>{t('nav.products')} ({products.length})</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {products.map(product => (
          <div key={product.id} className="cart-item" style={{ gap: '1rem' }}>
            <div className="cart-item-info">
              <img src={product.image} alt={product.title} style={{ width: '60px', height: '60px' }} />
              <div>
                <strong style={{ display: 'block' }}>{product.title}</strong>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {product.category} | ${product.price.toFixed(2)} | {product.available ? 'Available' : 'Out of stock'}
                </span>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                className="btn-primary" 
                style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.85rem', backgroundColor: '#28a745' }}
                onClick={() => handleEditClick(product)}
              >
                {t('admin.edit')}
              </button>
              <button 
                className="btn-danger" 
                style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                onClick={() => handleDeleteClick(product.id)}
              >
                {t('admin.delete')}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminPanel;
