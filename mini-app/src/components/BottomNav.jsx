import { haptic } from '../telegram.js';

const TABS = [
  { id: 'home', icon: '🏠', label: 'Bosh sahifa' },
  { id: 'catalog', icon: '🔍', label: 'Katalog' },
  { id: 'cart', icon: '🛒', label: 'Savatcha' },
  { id: 'profile', icon: '👤', label: 'Profil' },
];

export default function BottomNav({ tab, onChange, cartCount }) {
  return (
    <nav className="bottom-nav">
      {TABS.map((t) => (
        <button
          key={t.id}
          className={`nav-item ${tab === t.id ? 'active' : ''}`}
          onClick={() => {
            if (tab === t.id) return;
            haptic('light');
            onChange(t.id);
          }}
        >
          <span className="nav-icon">
            {t.icon}
            {t.id === 'cart' && cartCount > 0 && <span className="badge">{cartCount}</span>}
          </span>
          <span className="nav-label">{t.label}</span>
        </button>
      ))}
    </nav>
  );
}
