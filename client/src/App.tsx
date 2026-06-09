import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Delivery from './pages/Delivery';

function App() {
  return (
    <Router>
      <header style={{ padding: '1rem', borderBottom: '1px solid #ccc' }}>
        <nav style={{ display: 'flex', gap: '1rem' }}>
          <a href="/">Главная</a>
          <a href="/register">Войти</a>
          <a href="/cart">Корзина</a>
          <a href="/delivery">Доставка</a>
        </nav>
      </header>
      <main style={{ padding: '1rem' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/delivery" element={<Delivery />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
