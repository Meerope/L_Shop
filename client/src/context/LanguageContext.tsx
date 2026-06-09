import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Locale = 'ru' | 'en';

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => Promise<void>;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const dictionaries: Record<Locale, Record<string, string>> = {
  ru: {
    'nav.products': 'Товары',
    'nav.cart': 'Корзина',
    'nav.login': 'Войти',
    'nav.logout': 'Выйти',
    'nav.admin': 'Админ',
    'admin.title': 'Панель администратора',
    'admin.create': 'Создать товар',
    'admin.edit': 'Редактировать',
    'admin.delete': 'Удалить',
    'admin.submit': 'Сохранить',
    'admin.cancel': 'Отмена',
    'admin.form.title': 'Название',
    'admin.form.price': 'Цена',
    'admin.form.description': 'Описание',
    'admin.form.category': 'Категория',
    'admin.form.image': 'Ссылка на изображение',
    'admin.form.available': 'Доступен для заказа',
    'admin.form.tags': 'Теги (через запятую)',
    'catalog.title': 'Каталог товаров',
    'catalog.search': 'Поиск товаров...',
    'catalog.all': 'Все категории',
    'catalog.sort.none': 'Без сортировки',
    'catalog.sort.asc': 'Цена: по возрастанию',
    'catalog.sort.desc': 'Цена: по убыванию',
    'catalog.available': 'В наличии',
    'catalog.add_to_cart': 'В корзину',
    'catalog.out_of_stock': 'Нет в наличии',
    'catalog.recommended': 'Рекомендуем',
    'catalog.like': 'Нравится',
    'reviews.title': 'Отзывы',
    'reviews.no_reviews': 'Отзывов пока нет',
    'reviews.write': 'Написать отзыв',
    'reviews.text_placeholder': 'Ваш отзыв...',
    'reviews.rating': 'Оценка',
    'reviews.submit': 'Отправить',
    'reviews.only_auth': 'Войдите, чтобы оставить отзыв',
    'cart.title': 'Корзина',
    'cart.empty': 'Ваша корзина пуста',
    'cart.empty_desc': 'Самое время что-нибудь купить!',
    'cart.go_shop': 'Перейти к покупкам',
    'cart.total': 'Итого к оплате:',
    'cart.checkout': 'Оформить заказ',
    'cart.login_checkout': 'Войти для оформления',
    'cart.remove': 'Удалить',
    'auth.login': 'Вход',
    'auth.register': 'Регистрация',
    'auth.login_label': 'Логин',
    'auth.password_label': 'Пароль',
    'auth.name_label': 'Имя',
    'auth.email_label': 'E-mail',
    'auth.phone_label': 'Телефон',
    'auth.to_register': 'Нет аккаунта? Зарегистрироваться',
    'auth.to_login': 'Уже есть аккаунт? Войти',
    'delivery.title': 'Оформление доставки',
    'delivery.address': 'Адрес доставки',
    'delivery.phone': 'Телефон',
    'delivery.email': 'E-mail',
    'delivery.payment': 'Способ оплаты',
    'delivery.cash': 'Наличными при получении',
    'delivery.card': 'Банковской картой онлайн',
    'delivery.card_details': 'Данные карты',
    'delivery.card_number': 'Номер карты',
    'delivery.card_expiry': 'ММ/ГГ',
    'delivery.cvv': 'CVV',
    'delivery.amount': 'Сумма заказа:',
    'delivery.confirm': 'Подтвердить заказ',
    'delivery.empty': 'В корзине пусто',
    'delivery.success_title': 'Заказ успешно оформлен!',
    'delivery.success_desc': 'Мы свяжемся с вами в ближайшее время для подтверждения.',
    'delivery.to_home': 'На главную',
    'popup.title': 'Вы из Беларуси?',
    'popup.yes': 'Да',
    'popup.no': 'Нет'
  },
  en: {
    'nav.products': 'Products',
    'nav.cart': 'Cart',
    'nav.login': 'Login',
    'nav.logout': 'Logout',
    'nav.admin': 'Admin',
    'admin.title': 'Admin Panel',
    'admin.create': 'Create Product',
    'admin.edit': 'Edit',
    'admin.delete': 'Delete',
    'admin.submit': 'Save',
    'admin.cancel': 'Cancel',
    'admin.form.title': 'Title',
    'admin.form.price': 'Price',
    'admin.form.description': 'Description',
    'admin.form.category': 'Category',
    'admin.form.image': 'Image URL',
    'admin.form.available': 'Available for order',
    'admin.form.tags': 'Tags (comma separated)',
    'catalog.title': 'Product Catalog',
    'catalog.search': 'Search products...',
    'catalog.all': 'All categories',
    'catalog.sort.none': 'No sorting',
    'catalog.sort.asc': 'Price: Low to High',
    'catalog.sort.desc': 'Price: High to Low',
    'catalog.available': 'In stock',
    'catalog.add_to_cart': 'Add to cart',
    'catalog.out_of_stock': 'Out of stock',
    'catalog.recommended': 'Recommended',
    'catalog.like': 'Like',
    'reviews.title': 'Reviews',
    'reviews.no_reviews': 'No reviews yet',
    'reviews.write': 'Write a review',
    'reviews.text_placeholder': 'Your review...',
    'reviews.rating': 'Rating',
    'reviews.submit': 'Submit',
    'reviews.only_auth': 'Login to leave a review',
    'cart.title': 'Shopping Cart',
    'cart.empty': 'Your cart is empty',
    'cart.empty_desc': 'Time to buy something!',
    'cart.go_shop': 'Go to Shop',
    'cart.total': 'Total amount:',
    'cart.checkout': 'Checkout',
    'cart.login_checkout': 'Login to Checkout',
    'cart.remove': 'Remove',
    'auth.login': 'Login',
    'auth.register': 'Register',
    'auth.login_label': 'Username',
    'auth.password_label': 'Password',
    'auth.name_label': 'Name',
    'auth.email_label': 'E-mail',
    'auth.phone_label': 'Phone',
    'auth.to_register': 'No account? Register',
    'auth.to_login': 'Already have an account? Login',
    'delivery.title': 'Delivery Checkout',
    'delivery.address': 'Delivery Address',
    'delivery.phone': 'Phone number',
    'delivery.email': 'E-mail',
    'delivery.payment': 'Payment Method',
    'delivery.cash': 'Cash on delivery',
    'delivery.card': 'Credit Card Online',
    'delivery.card_details': 'Card Details',
    'delivery.card_number': 'Card Number',
    'delivery.card_expiry': 'MM/YY',
    'delivery.cvv': 'CVV',
    'delivery.amount': 'Order total:',
    'delivery.confirm': 'Confirm Order',
    'delivery.empty': 'Cart is empty',
    'delivery.success_title': 'Order Placed Successfully!',
    'delivery.success_desc': 'We will contact you shortly to confirm your order.',
    'delivery.to_home': 'Go to Home',
    'popup.title': 'Are you from Belarus?',
    'popup.yes': 'Yes',
    'popup.no': 'No'
  }
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>('ru');
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    // Read the locale cookie or ask backend
    fetch('/api/auth/locale')
      .then(res => res.json())
      .then(data => {
        if (data.locale) {
          setLocaleState(data.locale);
        }
        
        // Show popup if the "locale" cookie is NOT present in document.cookie
        const hasLocaleCookie = document.cookie.split(';').some(c => c.trim().startsWith('locale='));
        if (!hasLocaleCookie) {
          setShowPopup(true);
        }
      })
      .catch(() => {
        setShowPopup(true);
      });
  }, []);

  const changeLocale = async (newLocale: Locale) => {
    try {
      await fetch('/api/auth/locale', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locale: newLocale })
      });
      setLocaleState(newLocale);
    } catch (err) {
      console.error('Failed to set locale', err);
    }
  };

  const handlePopupResponse = async (fromBelarus: boolean) => {
    const chosenLocale: Locale = fromBelarus ? 'ru' : 'en';
    await changeLocale(chosenLocale);
    setShowPopup(false);
  };

  const t = (key: string): string => {
    return dictionaries[locale][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale: changeLocale, t }}>
      {children}
      
      {showPopup && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999
        }}>
          <div style={{
            background: 'white',
            padding: '2rem',
            borderRadius: '8px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.25)',
            textAlign: 'center',
            maxWidth: '350px',
            width: '90%'
          }}>
            <h3 style={{ marginBottom: '1.5rem', marginTop: 0 }}>
              {locale === 'ru' ? 'Вы из Беларуси?' : 'Are you from Belarus?'}
            </h3>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button 
                onClick={() => handlePopupResponse(true)} 
                className="btn-primary" 
                style={{ width: '100px' }}
              >
                {locale === 'ru' ? 'Да' : 'Yes'}
              </button>
              <button 
                onClick={() => handlePopupResponse(false)} 
                className="btn-primary"
                style={{ width: '100px', backgroundColor: '#6c757d' }}
                onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#5a6268')}
                onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#6c757d')}
              >
                {locale === 'ru' ? 'Нет' : 'No'}
              </button>
            </div>
          </div>
        </div>
      )}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
