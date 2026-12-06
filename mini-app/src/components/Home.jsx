import Stories from './Stories.jsx';
import ProductImage from './ProductImage.jsx';
import { formatPrice } from '../api.js';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Xayrli tong';
  if (hour < 18) return 'Xayrli kun';
  return 'Xayrli kech';
}

function Shelf({ title, items, onOpen, onAll }) {
  if (!items.length) return null;
  return (
    <section className="shelf">
      <div className="section-head">
        <h3>{title}</h3>
        <button className="link-btn" onClick={onAll}>
          Barchasi
        </button>
      </div>
      <div className="h-scroll">
        {items.map((p) => (
          <button key={p.id} className="mini-card" onClick={() => onOpen(p)}>
            <div className="mini-cover">
              <ProductImage src={p.imageUrl} alt={p.name} />
            </div>
            <div className="mini-card-body">
              <span className="mini-name">{p.name}</span>
              {p.oldPrice > p.newPrice && <span className="price-old">{formatPrice(p.oldPrice)}</span>}
              <span className="price-new">{formatPrice(p.newPrice)}</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

export default function Home({ name, products, onOrder, onOpenProduct }) {
  const deals = products.filter((p) => p.oldPrice && p.oldPrice > p.newPrice).slice(0, 12);
  const newest = products.slice(0, 12);
  const shayx = products.filter((p) => p.author === 'Шайх Муҳаммад Содиқ Муҳаммад Юсуф').slice(0, 12);

  return (
    <div className="page">
      <header className="home-header">
        <div>
          <p className="muted small">{greeting()} 👋</p>
          <h1 className="home-name">{name}</h1>
          <p className="muted">Bugun qaysi kitobni mutolaa qilamiz?</p>
        </div>
        <div className="avatar">{name.charAt(0).toUpperCase()}</div>
      </header>

      <Stories />

      <section className="hero">
        <div className="hero-text">
          <span className="hero-tag">🚚 Uyingizgacha yetkazamiz</span>
          <h2>Yangi buyurtma berish</h2>
          <p>«Hilol Nashr» kitoblari bir necha bosishda qo'lingizda</p>
          <button className="btn-primary" onClick={onOrder}>
            Katalogni ochish →
          </button>
        </div>
        <div className="hero-emoji" aria-hidden="true">
          📚
        </div>
      </section>

      <Shelf title="✨ Yangi kitoblar" items={newest} onOpen={onOpenProduct} onAll={onOrder} />
      <Shelf title="🔥 Chegirmadagilar" items={deals} onOpen={onOpenProduct} onAll={onOrder} />
      <Shelf title="📖 Shayx Muhammad Sodiq asarlari" items={shayx} onOpen={onOpenProduct} onAll={onOrder} />
    </div>
  );
}
