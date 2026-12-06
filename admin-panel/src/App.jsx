import { useEffect, useState } from 'react';
import Login from './pages/Login.jsx';
import Orders from './pages/Orders.jsx';
import Products from './pages/Products.jsx';
import { auth, setUnauthorizedHandler } from './api.js';

const PAGES = [
  { id: 'orders', icon: '📦', label: 'Buyurtmalar' },
  { id: 'products', icon: '📚', label: 'Kitoblar' },
];

export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => Boolean(auth.get()));
  const [page, setPage] = useState('orders');

  useEffect(() => {
    setUnauthorizedHandler(() => setLoggedIn(false));
  }, []);

  if (!loggedIn) return <Login onSuccess={() => setLoggedIn(true)} />;

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-logo">📚</span>
          <span>Hilol Nashr</span>
        </div>
        <nav className="menu">
          {PAGES.map((p) => (
            <button key={p.id} className={page === p.id ? 'active' : ''} onClick={() => setPage(p.id)}>
              <span>{p.icon}</span>
              {p.label}
            </button>
          ))}
        </nav>
        <button
          className="logout"
          onClick={() => {
            auth.clear();
            setLoggedIn(false);
          }}
        >
          ↩ Chiqish
        </button>
      </aside>

      <main className="content">{page === 'orders' ? <Orders /> : <Products />}</main>
    </div>
  );
}
