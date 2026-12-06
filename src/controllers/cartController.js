const config = require('../config/default');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const { notifyOrderAccepted } = require('./botController');

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function toCoord(value, max) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) && Math.abs(n) <= max ? n : null;
}

async function getProducts(req, res) {
  res.json(await Product.findAll());
}

async function getMe(req, res) {
  res.json(req.user);
}

async function getMyOrders(req, res) {
  res.json(await Order.findByUserId(req.user.id));
}

async function createOrder(req, res) {
  const { items, addGift, phone, address, latitude, longitude } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    throw httpError(400, "Savatcha bo'sh");
  }

  const qtyById = new Map();
  for (const item of items) {
    const id = Number(item?.productId);
    const qty = Number(item?.quantity);
    if (!Number.isInteger(id) || !Number.isInteger(qty) || qty < 1 || qty > 50) {
      throw httpError(400, "Savatchadagi mahsulotlar noto'g'ri");
    }
    qtyById.set(id, (qtyById.get(id) || 0) + qty);
  }

  const cleanPhone = String(phone || '').trim().slice(0, 32);
  if (cleanPhone.replace(/\D/g, '').length < 9) {
    throw httpError(400, "Telefon raqamini to'g'ri kiriting");
  }

  const lat = toCoord(latitude, 90);
  const lon = toCoord(longitude, 180);
  const hasCoords = lat !== null && lon !== null;
  const cleanAddress = String(address || '').trim().slice(0, 300);
  if (!cleanAddress && !hasCoords) {
    throw httpError(400, 'Yetkazib berish manzilini kiriting yoki lokatsiyani yuboring');
  }

  const products = await Product.findByIds([...qtyById.keys()]);
  if (products.length !== qtyById.size) {
    throw httpError(400, "Ba'zi kitoblar endi sotuvda yo'q. Savatchani yangilang");
  }

  const orderItems = products.map((p) => ({
    productId: p.id,
    name: p.name,
    price: p.newPrice,
    quantity: qtyById.get(p.id),
    imageUrl: p.imageUrl,
  }));

  if (addGift === true) {
    orderItems.push({
      productId: null,
      name: config.gift.name,
      price: config.gift.price,
      quantity: 1,
      imageUrl: null,
    });
  }

  const total = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  await User.updatePhone(req.user.id, cleanPhone);

  const order = await Order.create({
    userId: req.user.id,
    items: orderItems,
    total,
    location: cleanAddress || 'Lokatsiya yuborilgan (xaritada)',
    latitude: hasCoords ? lat : null,
    longitude: hasCoords ? lon : null,
  });

  try {
    await notifyOrderAccepted(req.user.telegramId, order);
  } catch (err) {
    console.error('⚠️ Botdan xabar yuborilmadi:', err.message);
  }

  res.status(201).json(order);
}

module.exports = {
  getProducts,
  getMe,
  getMyOrders,
  createOrder,
};
