import { useEffect, useState } from 'react';
import ProductImage from './ProductImage.jsx';
import { api, formatPrice, GIFT_PRICE } from '../api.js';
import { tg, initData, haptic, notify } from '../telegram.js';
import { storage } from '../storage.js';

function browserLocation(onOk, onFail) {
  if (!navigator.geolocation) {
    onFail();
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => onOk(pos.coords.latitude, pos.coords.longitude),
    () => onFail(),
    { enableHighAccuracy: true, timeout: 15000 },
  );
}

export default function Cart({
  products,
  loading,
  cart,
  changeQty,
  withGift,
  setWithGift,
  clearCart,
  user,
  goCatalog,
}) {
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(() => storage.get('address') || '');
  const [coords, setCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (user?.phone) setPhone((current) => current || user.phone);
  }, [user]);

  const lines = cart
    .map((item) => ({ ...item, product: products.find((p) => p.id === item.productId) }))
    .filter((item) => item.product);
  const subtotal = lines.reduce((sum, i) => sum + i.product.newPrice * i.quantity, 0);
  const total = subtotal + (withGift ? GIFT_PRICE : 0);

  if (done) {
    return (
      <div className="page">
        <div className="empty success">
          <div className="big-emoji">✅</div>
          <h2>Buyurtma qabul qilindi!</h2>
          <p className="muted">Tafsilotlar Telegram chatga yuborildi.</p>
        </div>
      </div>
    );
  }

  if (loading && cart.length > 0) {
    return (
      <div className="page">
        <h1 className="page-title">Savatcha</h1>
        <div className="cart-item skeleton" style={{ minHeight: 86 }} />
      </div>
    );
  }

  if (!lines.length) {
    return (
      <div className="page">
        <h1 className="page-title">Savatcha</h1>
        <div className="empty">
          <div className="big-emoji">🛒</div>
          <h3>Savatchangiz bo'sh</h3>
          <p className="muted">Katalogdan o'zingizga yoqqan kitobni tanlang</p>
          <button className="btn-primary" onClick={goCatalog}>
            Katalogga o'tish
          </button>
        </div>
      </div>
    );
  }

  const detectLocation = () => {
    setError('');
    setLocating(true);

    const onOk = (lat, lon) => {
      setCoords({ lat, lon });
      setLocating(false);
      haptic('light');
    };
    const onFail = (message) => {
      setLocating(false);
      setError(message || "Lokatsiyani aniqlab bo'lmadi. Manzilni qo'lda yozing.");
    };

    const lm = tg?.LocationManager;
    if (lm && tg.isVersionAtLeast?.('8.0')) {
      const ask = () => {
        if (!lm.isLocationAvailable) {
          browserLocation(onOk, onFail);
          return;
        }
        lm.getLocation((loc) => {
          if (loc) onOk(loc.latitude, loc.longitude);
          else if (lm.isAccessRequested && !lm.isAccessGranted) {
            onFail("Lokatsiyaga ruxsat berilmagan. Telegram sozlamalaridan ruxsat bering yoki manzilni qo'lda yozing.");
          } else onFail();
        });
      };
      if (lm.isInited) ask();
      else lm.init(ask);
      return;
    }

    browserLocation(onOk, onFail);
  };

  const submit = async () => {
    setError('');
    if (!initData) {
      setError('Buyurtma berish uchun ilovani Telegram bot orqali oching');
      return;
    }
    if (phone.replace(/\D/g, '').length < 9) {
      setError("Telefon raqamingizni to'g'ri kiriting");
      return;
    }
    if (!address.trim() && !coords) {
      setError('Manzilni kiriting yoki lokatsiyani yuboring');
      return;
    }

    setSending(true);
    try {
      await api.createOrder({
        items: lines.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        addGift: withGift,
        phone: phone.trim(),
        address: address.trim(),
        latitude: coords?.lat ?? null,
        longitude: coords?.lon ?? null,
      });
      storage.set('address', address.trim());
      clearCart();
      setDone(true);
      notify('success');
      setTimeout(() => {
        try {
          tg?.close();
        } catch {
          /* yopib bo'lmadi */
        }
      }, 900);
    } catch (e) {
      setError(e.message);
      notify('error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page">
      <div className="section-head">
        <h1 className="page-title">Savatcha</h1>
        <button className="link-btn" onClick={clearCart}>
          Tozalash
        </button>
      </div>

      <div className="cart-list">
        {lines.map((i) => (
          <div key={i.productId} className="cart-item">
            <ProductImage src={i.product.imageUrl} alt={i.product.name} className="cart-img" />
            <div className="cart-info">
              <span className="cart-name">{i.product.name}</span>
              {i.product.author && <span className="cart-author">{i.product.author}</span>}
              <span className="price-new">{formatPrice(i.product.newPrice * i.quantity)}</span>
            </div>
            <div className="stepper small">
              <button aria-label="Kamaytirish" onClick={() => changeQty(i.productId, -1)}>
                −
              </button>
              <span>{i.quantity}</span>
              <button aria-label="Ko'paytirish" onClick={() => changeQty(i.productId, 1)}>
                +
              </button>
            </div>
          </div>
        ))}
      </div>

      <label className={`upsell ${withGift ? 'on' : ''}`}>
        <span className="upsell-emoji">🎁</span>
        <span className="upsell-text">
          Kitoblaringizni <b>sovg'abop qadoqlab</b> berishimizni xohlaysizmi? Atigi <b>5,000 so'm</b>
        </span>
        <span className="switch">
          <input
            type="checkbox"
            checked={withGift}
            onChange={(e) => {
              setWithGift(e.target.checked);
              haptic('light');
            }}
          />
          <span className="slider" />
        </span>
      </label>

      <h3 className="block-title">Yetkazib berish</h3>
      <div className="form">
        <label className="field">
          <span>Telefon raqam</span>
          <input
            type="tel"
            inputMode="tel"
            placeholder="+998 90 123 45 67"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
        <label className="field">
          <span>Manzil</span>
          <textarea
            rows={2}
            placeholder="Ko'cha, uy, xonadon, mo'ljal"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </label>
        <button
          type="button"
          className={`btn-secondary loc-btn ${coords ? 'ok' : ''}`}
          onClick={detectLocation}
          disabled={locating}
        >
          {locating ? 'Aniqlanmoqda...' : coords ? '✅ Lokatsiya olindi' : '📍 Joylashuvimni yuborish'}
        </button>
      </div>

      <div className="summary">
        <div className="row">
          <span>Kitoblar</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        {withGift && (
          <div className="row">
            <span>Sovg'abop qadoq</span>
            <span>{formatPrice(GIFT_PRICE)}</span>
          </div>
        )}
        <div className="row">
          <span>Yetkazib berish</span>
          <span className="green">Bepul</span>
        </div>
        <div className="row total">
          <span>Jami</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      <div className="sticky-cta">
        <button className="btn-primary btn-big" onClick={submit} disabled={sending}>
          {sending ? 'Yuborilmoqda...' : `Buyurtmani tasdiqlash — ${formatPrice(total)}`}
        </button>
      </div>
    </div>
  );
}
