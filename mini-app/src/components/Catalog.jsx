import { useEffect, useMemo, useState } from 'react';

const PAGE = 40;
import ProductImage from './ProductImage.jsx';
import { formatPrice } from '../api.js';

export default function Catalog({ products, loading, error, onRetry, category, setCategory, onOpen, onAdd }) {
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(PAGE);

  const categories = useMemo(() => ['Hammasi', ...new Set(products.map((p) => p.category))], [products]);

  const q = query.trim().toLowerCase();

  useEffect(() => {
    setVisible(PAGE);
  }, [q, category]);
  const list = products.filter(
    (p) =>
      (category === 'Hammasi' || p.category === category) &&
      (p.name.toLowerCase().includes(q) || (p.author || '').toLowerCase().includes(q)),
  );

  return (
    <div className="page">
      <h1 className="page-title">Katalog</h1>
      <p className="muted small catalog-count">{list.length} ta kitob</p>

      <div className="search">
        <span aria-hidden="true">🔍</span>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Kitob yoki muallif qidirish..." />
      </div>

      <div className="chips h-scroll">
        {categories.map((c) => (
          <button key={c} className={`chip ${c === category ? 'active' : ''}`} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      {loading && (
        <div className="grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card skeleton" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="empty">
          <div className="big-emoji">😕</div>
          <p className="muted">{error}</p>
          <button className="btn-secondary" onClick={onRetry}>
            Qayta urinish
          </button>
        </div>
      )}

      {!loading && !error && list.length === 0 && (
        <div className="empty">
          <div className="big-emoji">🔎</div>
          <p className="muted">Hech narsa topilmadi</p>
        </div>
      )}

      {!loading && !error && list.length > 0 && (
        <div className="grid">
          {list.slice(0, visible).map((p) => {
            const hasDiscount = p.oldPrice && p.oldPrice > p.newPrice;
            return (
              <div key={p.id} className="card" onClick={() => onOpen(p)}>
                <div className="card-img">
                  <ProductImage src={p.imageUrl} alt={p.name} />
                  {hasDiscount && (
                    <span className="discount">−{Math.round((1 - p.newPrice / p.oldPrice) * 100)}%</span>
                  )}
                </div>
                <div className="card-body">
                  <h3 className="card-name">{p.name}</h3>
                  {p.author && <p className="card-author">{p.author}</p>}
                  <div className="card-bottom">
                    <div className="prices">
                      {hasDiscount && <span className="price-old">{formatPrice(p.oldPrice)}</span>}
                      <span className="price-new">{formatPrice(p.newPrice)}</span>
                    </div>
                    <button
                      className="add-btn"
                      aria-label="Savatchaga qo'shish"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAdd(p.id);
                      }}
                    >
                      ➕
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && !error && list.length > visible && (
        <button className="btn-secondary load-more" onClick={() => setVisible((v) => v + PAGE)}>
          Yana ko'rsatish ({list.length - visible} ta qoldi)
        </button>
      )}
    </div>
  );
}
