const TOKEN_KEY = 'pizza_admin_token';

export const auth = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

async function request(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`/api/admin${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth.get() || ''}`,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Serverga ulanib bo‘lmadi. Backend ishlayotganini tekshiring');
  }

  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && path !== '/login') {
    auth.clear();
    onUnauthorized();
  }
  if (!res.ok) {
    if (res.status >= 500 && !data.message) throw new Error('Serverga ulanib bo‘lmadi. Backend ishlayotganini tekshiring');
    throw new Error(data.message || 'Xatolik yuz berdi');
  }
  return data;
}

export const api = {
  login: (password) => request('/login', { method: 'POST', body: { password } }),
  orders: () => request('/orders'),
  setStatus: (id, status) => request(`/orders/${id}/status`, { method: 'PATCH', body: { status } }),
  products: () => request('/products'),
  createProduct: (data) => request('/products', { method: 'POST', body: data }),
  updateProduct: (id, data) => request(`/products/${id}`, { method: 'PUT', body: data }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),
};

export const formatPrice = (n) => `${Number(n || 0).toLocaleString('en-US')} so'm`;

export const formatDate = (value) => {
  const d = new Date(value);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

export const isToday = (value) => new Date(value).toDateString() === new Date().toDateString();
