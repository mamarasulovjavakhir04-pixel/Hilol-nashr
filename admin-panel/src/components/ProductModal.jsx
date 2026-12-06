import { useState } from 'react';
import { api } from '../api.js';

const EMPTY = {
  name: '',
  author: '',
  category: '',
  imageUrl: '',
  description: '',
  ingredients: '',
  oldPrice: '',
  newPrice: '',
};

function toForm(product) {
  if (!product) return EMPTY;
  return {
    name: product.name,
    author: product.author || '',
    category: product.category,
    imageUrl: product.imageUrl,
    description: product.description || '',
    ingredients: (product.ingredients || []).join(', '),
    oldPrice: product.oldPrice ?? '',
    newPrice: product.newPrice,
  };
}

export default function ProductModal({ product, categories, onClose, onSaved }) {
  const [form, setForm] = useState(() => toForm(product));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [imgOk, setImgOk] = useState(true);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (key === 'imageUrl') setImgOk(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload = {
      ...form,
      oldPrice: form.oldPrice === '' ? null : Number(form.oldPrice),
      newPrice: Number(form.newPrice),
    };
    try {
      const saved = product ? await api.updateProduct(product.id, payload) : await api.createProduct(payload);
      onSaved(saved);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <form className="modal" onMouseDown={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-head">
          <h2>{product ? 'Kitobni tahrirlash' : 'Yangi kitob qo‘shish'}</h2>
          <button type="button" className="close" onClick={onClose} aria-label="Yopish">
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="form-grid">
            <label className="field">
              <span>Nomi *</span>
              <input value={form.name} onChange={set('name')} placeholder="Masalan: Бахтиёр оила" required />
            </label>
            <label className="field">
              <span>Muallif</span>
              <input value={form.author} onChange={set('author')} placeholder="Masalan: Шайх Муҳаммад Содиқ Муҳаммад Юсуф" />
            </label>
            <label className="field">
              <span>Kategoriya *</span>
              <input
                value={form.category}
                onChange={set('category')}
                list="category-list"
                placeholder="Masalan: Қуръони Карим"
                required
              />
              <datalist id="category-list">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </label>
            <label className="field">
              <span>Eski narx (so'm)</span>
              <input type="number" min="0" step="1" value={form.oldPrice} onChange={set('oldPrice')} placeholder="Ixtiyoriy" />
            </label>
            <label className="field">
              <span>Yangi narx (so'm) *</span>
              <input type="number" min="1" step="1" value={form.newPrice} onChange={set('newPrice')} required />
            </label>
          </div>

          <label className="field">
            <span>Muqova rasmi manzili (URL) *</span>
            <input value={form.imageUrl} onChange={set('imageUrl')} placeholder="https://..." required />
          </label>
          {form.imageUrl && (
            <div className="img-preview">
              {imgOk ? (
                <img src={form.imageUrl} alt="Ko'rinishi" onError={() => setImgOk(false)} />
              ) : (
                <span className="muted small">⚠️ Rasm ochilmadi. Manzilni tekshiring</span>
              )}
            </div>
          )}

          <label className="field">
            <span>Ta'rifi</span>
            <textarea rows={4} value={form.description} onChange={set('description')} placeholder="Kitob haqida qisqacha" />
          </label>


          {error && <div className="error-box">{error}</div>}
        </div>

        <div className="modal-foot">
          <button type="button" className="btn btn-light" onClick={onClose}>
            Bekor qilish
          </button>
          <button className="btn btn-primary" disabled={saving}>
            {saving ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
        </div>
      </form>
    </div>
  );
}
