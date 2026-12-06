const crypto = require('crypto');
const config = require('../config/default');
const User = require('../models/User');

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest();
}

function safeEqual(a, b) {
  return crypto.timingSafeEqual(sha256(a), sha256(b));
}

/**
 * Telegram Mini App'dan kelgan initData'ni tekshiradi.
 * To'g'ri bo'lsa Telegram foydalanuvchisini qaytaradi, aks holda null.
 */
function validateInitData(initData) {
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(config.botToken).digest();
  const calculated = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

  if (!safeEqual(calculated, hash)) return null;

  const authDate = Number(params.get('auth_date'));
  if (!authDate || Date.now() / 1000 - authDate > config.initDataMaxAgeSec) return null;

  try {
    return JSON.parse(params.get('user') || 'null');
  } catch {
    return null;
  }
}

async function telegramAuth(req, res, next) {
  try {
    const initData = req.get('x-telegram-init-data');
    if (!initData) {
      return res.status(401).json({ message: 'Iltimos, ilovani Telegram bot orqali oching' });
    }

    const tgUser = validateInitData(initData);
    if (!tgUser || !tgUser.id) {
      return res.status(401).json({ message: "Telegram ma'lumotlari tasdiqlanmadi. Ilovani qayta oching" });
    }

    req.tgUser = tgUser;
    req.user = await User.upsertFromTelegram(tgUser);
    return next();
  } catch (err) {
    return next(err);
  }
}

function createAdminToken() {
  return crypto.createHmac('sha256', config.botToken).update(`admin:${config.adminPassword}`).digest('hex');
}

function checkAdminPassword(password) {
  return safeEqual(String(password || ''), config.adminPassword);
}

function adminAuth(req, res, next) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token || !safeEqual(token, createAdminToken())) {
    return res.status(401).json({ message: 'Avval tizimga kiring' });
  }
  return next();
}

module.exports = {
  telegramAuth,
  adminAuth,
  createAdminToken,
  checkAdminPassword,
  validateInitData,
  safeEqual,
};
