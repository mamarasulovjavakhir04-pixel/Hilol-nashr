import { useCallback, useEffect, useState } from 'react';
import ProductModal from '../components/ProductModal.jsx';
import { api, formatPrice } from '../api.js';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | product
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(50);

  const load = useCallback(async () => {
    try {
      setProducts(await api.products());
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (product) => {
    if (!window.confirm(`"${product.name}" kitobini o'chirmoqchimisiz?`)) return;
    try {
      await api.deleteProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    } catch (e) {
      setError(e.message);
    }
  };

  const onSaved = (saved) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [...prev, saved];
    });
    setEditing(null);
  };

  const categories = [...new Set(products.map((p) => p.category))];
  const q = query.trim().toLowerCase();
  const filtered = q
    ? products.filter((p) => `${p.name} ${p.author} ${p.category}`.toLowerCase().includes(q))
    : products;
  const shown = filtered.slice(0, limit);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Kitoblar</h1>
          <p className="muted small">Jami: {products.length} ta kitob</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing('new')}>
          + Yangi kitob
        </button>
      </div>

      <input
        className="search-input"
        placeholder="Nomi, muallifi yoki kategoriyasi bo'yicha qidirish..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setLimit(50);
        }}
      />

      {error && <div className="error-box">{error}</div>}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Muqova</th>
              <th>Nomi</th>
              <th>Kategoriya</th>
              <th>Eski narx</th>
              <th>Yangi narx</th>
              <th className="right">Amallar</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="center muted">
                  Yuklanmoqda...
                </td>
              </tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="center muted">
                  Kitob topilmadi
                </td>
              </tr>
            )}
            {shown.map((p) => (
              <tr key={p.id}>
                <td>
                  <img className="thumb" src={p.imageUrl} alt={p.name} />
                </td>
                <td>
                  <div className="bold">{p.name}</div>
                  {p.author && <div className="small author">✍️ {p.author}</div>}
                  <div className="muted small clamp">{p.description}</div>
                </td>
                <td>
                  <span className="pill">{p.category}</span>
                </td>
                <td className="muted strike nowrap">{p.oldPrice ? formatPrice(p.oldPrice) : '—'}</td>
                <td className="bold red nowrap">{formatPrice(p.newPrice)}</td>
                <td className="right nowrap">
                  <button className="btn btn-light small" onClick={() => setEditing(p)}>
                    ✏️ Tahrirlash
                  </button>
                  <button className="btn btn-danger small" onClick={() => remove(p)}>
                    🗑 O'chirish
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length > limit && (
        <div className="center load-more">
          <button className="btn btn-light" onClick={() => setLimit((l) => l + 50)}>
            Yana ko'rsatish ({filtered.length - limit} ta qoldi)
          </button>
        </div>
      )}

      {editing && (
        <ProductModal
          product={editing === 'new' ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={onSaved}
        />
      )}
    </div>
  );
}
