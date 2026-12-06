import { useCallback, useEffect, useRef, useState } from 'react';
import Onboarding from './components/Onboarding.jsx';
import Home from './components/Home.jsx';
import Catalog from './components/Catalog.jsx';
import Cart from './components/Cart.jsx';
import Profile from './components/Profile.jsx';
import ProductSheet from './components/ProductSheet.jsx';
import BottomNav from './components/BottomNav.jsx';
import { api } from './api.js';
import { storage } from './storage.js';
import { initData, tgUser, haptic } from './telegram.js';

export default function App() {
  const [onboarded, setOnboarded] = useState(() => storage.get('onboarded') === '1');
  const [tab, setTab] = useState('home');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState(() => storage.getJSON('cart', []));
  const [withGift, setWithGift] = useState(false);
  const [selected, setSelected] = useState(null);
  const [category, setCategory] = useState('Hammasi');
  const [toast, setToast] = useState('');
  const toastTimer = useRef();

  const loadProducts = useCallback(() => {
    setLoading(true);
    setLoadError('');
    api
      .products()
      .then(setProducts)
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadProducts();
    if (initData) api.me().then(setUser).catch(() => {});
  }, [loadProducts]);

  useEffect(() => {
    storage.setJSON('cart', cart);
  }, [cart]);

  // Sotuvdan olingan kitoblarni savatchadan olib tashlaymiz
  useEffect(() => {
    if (loading || loadError) return;
    const ids = new Set(products.map((p) => p.id));
    setCart((prev) => {
      const next = prev.filter((i) => ids.has(i.productId));
      return next.length === prev.length ? prev : next;
    });
  }, [products, loading, loadError]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab]);

  const showToast = useCallback((message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 1800);
  }, []);

  const addToCart = (productId, quantity = 1) => {
    setCart((prev) => {
      const exists = prev.find((i) => i.productId === productId);
      if (exists) {
        return prev.map((i) =>
          i.productId === productId ? { ...i, quantity: Math.min(50, i.quantity + quantity) } : i,
        );
      }
      return [...prev, { productId, quantity }];
    });
    haptic('light');
    showToast("Savatchaga qo'shildi ✓");
  };

  const changeQty = (productId, delta) => {
    haptic('light');
    setCart((prev) =>
      prev
        .map((i) => (i.productId === productId ? { ...i, quantity: Math.min(50, i.quantity + delta) } : i))
        .filter((i) => i.quantity > 0),
    );
  };

  const clearCart = () => {
    setCart([]);
    setWithGift(false);
  };

  const repeatOrder = (order) => {
    const available = new Set(products.map((p) => p.id));
    const books = order.items.filter((i) => i.productId);
    const items = books.filter((i) => available.has(i.productId));

    if (!items.length) {
      showToast("Bu kitoblar hozir sotuvda yo'q");
      return;
    }

    setCart(items.map((i) => ({ productId: i.productId, quantity: i.quantity })));
    setWithGift(order.items.some((i) => !i.productId));
    setTab('cart');
    haptic('medium');
    if (items.length < books.length) showToast("Ba'zi kitoblar hozir sotuvda yo'q");
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const displayName =
    user?.name || [tgUser?.first_name, tgUser?.last_name].filter(Boolean).join(' ') || 'Mehmon';

  if (!onboarded) {
    return (
      <Onboarding
        onFinish={() => {
          storage.set('onboarded', '1');
          setOnboarded(true);
        }}
      />
    );
  }

  return (
    <div className="app">
      <main className="screen" key={tab}>
        {tab === 'home' && (
          <Home
            name={displayName}
            products={products}
            onOrder={() => setTab('catalog')}
            onOpenProduct={setSelected}
          />
        )}
        {tab === 'catalog' && (
          <Catalog
            products={products}
            loading={loading}
            error={loadError}
            onRetry={loadProducts}
            category={category}
            setCategory={setCategory}
            onOpen={setSelected}
            onAdd={addToCart}
          />
        )}
        {tab === 'cart' && (
          <Cart
            products={products}
            loading={loading}
            cart={cart}
            changeQty={changeQty}
            withGift={withGift}
            setWithGift={setWithGift}
            clearCart={clearCart}
            user={user}
            goCatalog={() => setTab('catalog')}
          />
        )}
        {tab === 'profile' && <Profile name={displayName} user={user} onRepeat={repeatOrder} />}
      </main>

      <BottomNav tab={tab} onChange={setTab} cartCount={cartCount} />

      {selected && (
        <ProductSheet
          product={selected}
          onClose={() => setSelected(null)}
          onAdd={(qty) => {
            addToCart(selected.id, qty);
            setSelected(null);
          }}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
