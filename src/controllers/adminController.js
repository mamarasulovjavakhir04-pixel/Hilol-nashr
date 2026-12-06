const fs = require('fs');
const path = require('path');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { createAdminToken, checkAdminPassword, safeEqual } = require('../middlewares/auth.middleware');

const STATUSES = ['KUTILMOQDA', 'YETKAZILDI'];

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw httpError(400, "Noto'g'ri ID");
  return id;
}

function parseProduct(body = {}) {
  const name = String(body.name || '').trim();
  const author = String(body.author || '').trim();
  const category = String(body.category || '').trim();
  const imageUrl = String(body.imageUrl || '').trim();
  const description = String(body.description || '').trim();

  let { ingredients } = body;
  if (typeof ingredients === 'string') ingredients = ingredients.split(',');
  ingredients = Array.isArray(ingredients)
    ? ingredients.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const newPrice = Number(body.newPrice);
  const oldPrice = body.oldPrice === '' || body.oldPrice === null || body.oldPrice === undefined
    ? null
    : Number(body.oldPrice);

  if (!name) throw httpError(400, 'Kitob nomini kiriting');
  if (!category) throw httpError(400, 'Kategoriyani kiriting');
  if (!imageUrl) throw httpError(400, 'Rasm manzilini (URL) kiriting');
  if (!Number.isInteger(newPrice) || newPrice <= 0) {
    throw httpError(400, "Yangi narx musbat butun son bo'lishi kerak");
  }
  if (oldPrice !== null && (!Number.isInteger(oldPrice) || oldPrice <= 0)) {
    throw httpError(400, "Eski narx musbat butun son bo'lishi kerak (yoki bo'sh qoldiring)");
  }

  return { name, author, category, imageUrl, description, ingredients, newPrice, oldPrice };
}

async function login(req, res) {
  const { password } = req.body || {};
  if (!checkAdminPassword(password)) throw httpError(401, "Parol noto'g'ri");
  res.json({ token: createAdminToken() });
}

async function getOrders(req, res) {
  res.json(await Order.findAll());
}

async function updateOrderStatus(req, res) {
  const id = parseId(req.params.id);
  const { status } = req.body || {};
  if (!STATUSES.includes(status)) throw httpError(400, "Noto'g'ri holat");
  res.json(await Order.updateStatus(id, status));
}

async function getProducts(req, res) {
  res.json(await Product.findAll());
}

async function createProduct(req, res) {
  const product = await Product.create(parseProduct(req.body));
  res.status(201).json(product);
}

async function updateProduct(req, res) {
  const id = parseId(req.params.id);
  res.json(await Product.update(id, parseProduct(req.body)));
}

async function deleteProduct(req, res) {
  const id = parseId(req.params.id);
  await Product.remove(id);
  res.json({ ok: true });
}

// Butun katalogni bir yo'la almashtirish (masalan, nashriyot saytidan olingan ro'yxat)
async function importProducts(req, res) {
  let { body } = req;
  if (typeof body === 'string') {
    // Boshqa saytdan yuborilgan oddiy matnli so'rov: token tanasida keladi
    try {
      body = JSON.parse(body);
    } catch {
      throw httpError(400, "Noto'g'ri ma'lumot");
    }
    const tokenOk = body.token && safeEqual(String(body.token), createAdminToken());
    const passwordOk = body.password && checkAdminPassword(body.password);
    if (!tokenOk && !passwordOk) {
      throw httpError(401, 'Avval tizimga kiring');
    }
  }
  const list = Array.isArray(body?.products) ? body.products : null;
  if (!list || list.length === 0) throw httpError(400, "Kitoblar ro'yxati bo'sh");

  const data = [];
  list.forEach((item, i) => {
    try {
      data.push(parseProduct(item));
    } catch (err) {
      throw httpError(400, `${i + 1}-qatorda xato: ${err.message}`);
    }
  });

  const count = await Product.replaceAll(data);

  const backupPath = path.join(__dirname, '..', '..', 'prisma', 'books.json');
  try {
    fs.writeFileSync(backupPath, JSON.stringify(data, null, 2), 'utf8');
  } catch {
    /* serverda fayl tizimi faqat o'qish uchun bo'lishi mumkin */
  }

  res.json({ ok: true, count });
}

module.exports = {
  importProducts,
  login,
  getOrders,
  updateOrderStatus,
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
