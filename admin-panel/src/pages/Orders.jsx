import { useCallback, useEffect, useRef, useState } from 'react';
import { api, formatPrice, formatDate, isToday } from '../api.js';

const REFRESH_MS = 5000;

const FILTERS = [
  { id: 'ALL', label: 'Hammasi' },
  { id: 'KUTILMOQDA', label: 'Kutilmoqda' },
  { id: 'YETKAZILDI', label: 'Yetkazildi' },
];

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch {
    /* ovoz chiqarib bo'lmadi */
  }
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [updatedAt, setUpdatedAt] = useState(null);
  const [newIds, setNewIds] = useState(() => new Set());
  const knownIds = useRef(null);

  const load = useCallback(async () => {
    try {
      const data = await api.orders();
      if (knownIds.current) {
        const fresh = data.filter((o) => !knownIds.current.has(o.id)).map((o) => o.id);
        if (fresh.length) {
          setNewIds((prev) => new Set([...prev, ...fresh]));
          playBeep();
        }
      }
      knownIds.current = new Set(data.map((o) => o.id));
      setOrders(data);
      setError('');
      setUpdatedAt(new Date());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  const toggleStatus = async (order) => {
    const status = order.status === 'KUTILMOQDA' ? 'YETKAZILDI' : 'KUTILMOQDA';
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
    try {
      await api.setStatus(order.id, status);
    } catch (e) {
      setError(e.message);
      load();
    }
  };

  const markSeen = (id) => {
    if (!newIds.has(id)) return;
    setNewIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const todayOrders = orders.filter((o) => isToday(o.createdAt));
  const pendingCount = orders.filter((o) => o.status === 'KUTILMOQDA').length;
  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
  const list = filter === 'ALL' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Buyurtmalar</h1>
          <p className="muted small">
            Har {REFRESH_MS / 1000} soniyada avtomatik yangilanadi
            {updatedAt && ` · oxirgi: ${updatedAt.toLocaleTimeString('ru-RU')}`}
          </p>
        </div>
        <button className="btn btn-light" onClick={load}>
          ⟳ Yangilash
        </button>
      </div>

      <div className="stats">
        <div className="stat">
          <span className="muted small">Bugungi buyurtmalar</span>
          <b>{todayOrders.length}</b>
        </div>
        <div className="stat">
          <span className="muted small">Kutilmoqda</span>
          <b className="orange">{pendingCount}</b>
        </div>
        <div className="stat">
          <span className="muted small">Bugungi tushum</span>
          <b>{formatPrice(todayRevenue)}</b>
        </div>
      </div>

      {newIds.size > 0 && <div className="new-banner">🔔 {newIds.size} ta yangi buyurtma keldi!</div>}

      <div className="tabs">
        {FILTERS.map((f) => (
          <button key={f.id} className={filter === f.id ? 'active' : ''} onClick={() => setFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>

      {error && <div className="error-box">{error}</div>}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Mijoz</th>
              <th>Telefon</th>
              <th>Buyurtma</th>
              <th>Manzil</th>
              <th>Jami summa</th>
              <th>Sana</th>
              <th>Holati</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={8} className="center muted">
                  Yuklanmoqda...
                </td>
              </tr>
            )}
            {!loading && list.length === 0 && (
              <tr>
                <td colSpan={8} className="center muted">
                  Hozircha buyurtmalar yo'q
                </td>
              </tr>
            )}
            {list.map((o) => (
              <tr key={o.id} className={newIds.has(o.id) ? 'row-new' : ''} onMouseEnter={() => markSeen(o.id)}>
                <td className="bold">#{o.id}</td>
                <td className="bold">{o.user?.name || '—'}</td>
                <td className="nowrap">
                  {o.user?.phone ? <a href={`tel:${o.user.phone}`}>{o.user.phone}</a> : '—'}
                </td>
                <td>
                  <ul className="items">
                    {o.items.map((i, idx) => (
                      <li key={idx}>
                        {i.name} <span className="muted">× {i.quantity}</span>
                      </li>
                    ))}
                  </ul>
                </td>
                <td className="addr">
                  {o.location}
                  {o.latitude != null && o.longitude != null && (
                    <a
                      className="map-link"
                      href={`https://maps.google.com/?q=${o.latitude},${o.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      📍 Xaritada ko'rish
                    </a>
                  )}
                </td>
                <td className="bold nowrap">{formatPrice(o.total)}</td>
                <td className="nowrap muted">{formatDate(o.createdAt)}</td>
                <td>
                  <button
                    className={`status-btn ${o.status === 'YETKAZILDI' ? 'done' : 'wait'}`}
                    title="Holatni o'zgartirish uchun bosing"
                    onClick={() => toggleStatus(o)}
                  >
                    {o.status === 'YETKAZILDI' ? '✓ Yetkazildi' : '⏳ Kutilmoqda'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
