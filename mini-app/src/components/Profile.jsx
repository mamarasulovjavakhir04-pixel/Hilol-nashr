import { useEffect, useState } from 'react';
import { api, formatPrice, formatDate } from '../api.js';
import { initData } from '../telegram.js';

export default function Profile({ name, user, onRepeat }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!initData) {
      setLoading(false);
      setError("Buyurtmalar tarixini ko'rish uchun ilovani Telegram bot orqali oching");
      return;
    }
    api
      .myOrders()
      .then(setOrders)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <h1 className="page-title">Profil</h1>

      <div className="profile-card">
        <div className="avatar big">{name.charAt(0).toUpperCase()}</div>
        <div>
          <h2>{name}</h2>
          <p className="muted">{user?.phone || 'Telefon raqam kiritilmagan'}</p>
        </div>
      </div>

      <h3 className="block-title">📜 Mening buyurtmalarim</h3>

      {loading && <div className="order-card skeleton" style={{ minHeight: 140 }} />}

      {!loading && error && (
        <div className="empty">
          <p className="muted">{error}</p>
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="empty">
          <div className="big-emoji">🧾</div>
          <p className="muted">Hali buyurtmalar yo'q</p>
        </div>
      )}

      {orders.map((o) => {
        const delivered = o.status === 'YETKAZILDI';
        return (
          <div key={o.id} className="order-card">
            <div className="order-head">
              <span className="order-id">Buyurtma #{o.id}</span>
              <span className={`status ${delivered ? 'done' : 'wait'}`}>
                {delivered ? 'Yetkazildi' : 'Kutilmoqda'}
              </span>
            </div>
            <p className="muted small">{formatDate(o.createdAt)}</p>
            <ul className="order-items">
              {o.items.map((i, idx) => (
                <li key={idx}>
                  <span>
                    {i.name} × {i.quantity}
                  </span>
                  <span>{formatPrice(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="order-foot">
              <div className="order-total">
                <span>Jami</span>
                <b>{formatPrice(o.total)}</b>
              </div>
              <button className="btn-secondary" onClick={() => onRepeat(o)}>
                🔁 Yana shundan buyurtma qilish
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
