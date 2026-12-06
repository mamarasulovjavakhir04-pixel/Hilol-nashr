const path = require('path');
const crypto = require('crypto');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const config = {
  port: Number(process.env.PORT) || 3000,
  botToken: (process.env.BOT_TOKEN || '').trim(),
  // Vercel'da manzil avtomatik olinadi, kompyuterda esa .env dagi WEBAPP_URL ishlatiladi
  webAppUrl: process.env.VERCEL
    ? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
    : (process.env.WEBAPP_URL || '').trim().replace(/\/+$/, ''),
  adminPassword: (process.env.ADMIN_PASSWORD || 'admin12345').trim(),
  initDataMaxAgeSec: 24 * 60 * 60,
  gift: {
    name: "Sovg'abop qadoqlash",
    price: 5000,
  },
};

if (!process.env.DATABASE_URL) {
  console.error("❌ .env faylida DATABASE_URL topilmadi");
  process.exit(1);
}

if (!config.botToken) {
  console.error("❌ .env faylida BOT_TOKEN topilmadi");
  process.exit(1);
}

config.isWebAppReady = config.webAppUrl.startsWith('https://');
config.webhookSecret = crypto.createHash('sha256').update(`webhook:${config.botToken}`).digest('hex').slice(0, 48);

module.exports = config;
