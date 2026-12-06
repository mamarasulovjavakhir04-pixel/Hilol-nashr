const config = require('./config/default');
const express = require('express');
const cors = require('cors');
const { webhookCallback } = require('grammy');

const bot = require('./core/bot');
const registerBotRoutes = require('./routes/bot.routes');
const clientRoutes = require('./routes/client.routes');
const adminRoutes = require('./routes/admin.routes');

registerBotRoutes(bot);

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Telegram webhook (serverda ishlaganda)
app.post('/api/bot', webhookCallback(bot, 'express', { secretToken: config.webhookSecret }));

app.use('/api/admin', adminRoutes);
app.use('/api', clientRoutes);

app.use('/api', (req, res) => res.status(404).json({ message: 'Bunday manzil topilmadi' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.code === 'P2025') {
    return res.status(404).json({ message: "Ma'lumot topilmadi" });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: "Noto'g'ri so'rov" });
  }
  if (err.status) {
    return res.status(err.status).json({ message: err.message });
  }
  console.error('❌ Server xatosi:', err);
  return res.status(500).json({ message: 'Serverda xatolik yuz berdi' });
});

module.exports = app;
