import { initData } from './telegram.js';

async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-telegram-init-data': initData,
      'ngrok-skip-browser-warning': 'true',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Xatolik yuz berdi. Qaytadan urinib ko'ring");
  return data;
}

export const api = {
  products: () => request('/products'),
  me: () => request('/me'),
  myOrders: () => request('/orders/my'),
  createOrder: (body) => request('/orders', { method: 'POST', body: JSON.stringify(body) }),
};

export const GIFT_PRICE = 5000;

export const formatPrice = (n) => `${Number(n || 0).toLocaleString('en-US')} so'm`;

export const formatDate = (value) => {
  const d = new Date(value);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}, ${p(d.getHours())}:${p(d.getMinutes())}`;
};
