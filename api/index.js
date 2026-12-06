// Vercel uchun: API, Telegram webhook va bot sozlamalari
let app;
let bot;
let config;
let loadError = null;

try {
  config = require('../src/config/default');
  app = require('../src/app');
  bot = require('../src/core/bot');
} catch (err) {
  loadError = err;
  console.error('❌ Server ishga tushmadi:', err);
}

let setupPromise = null;

async function setupTelegram() {
  if (!config.isWebAppReady) return;
  await bot.init();

  const hookUrl = `${config.webAppUrl}/api/bot`;
  const info = await bot.api.getWebhookInfo();
  if (info.url === hookUrl) return;

  await bot.api.setWebhook(hookUrl, { secret_token: config.webhookSecret });
  await bot.api.setMyCommands([
    { command: 'start', description: 'Botni ishga tushirish' },
    { command: 'menu', description: 'Kitoblar katalogini ochish' },
  ]);
  await bot.api.setChatMenuButton({
    menu_button: { type: 'web_app', text: '📚 Kitoblar', web_app: { url: config.webAppUrl } },
  });
  console.log(`🤖 Webhook o'rnatildi: ${hookUrl}`);
}

module.exports = async (req, res) => {
  if (loadError) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ message: `Server sozlanmagan: ${loadError.message}` }));
    return;
  }
  if (!setupPromise) {
    setupPromise = setupTelegram().catch((err) => {
      setupPromise = null;
      console.error('⚠️ Telegram sozlanmadi:', err.message);
    });
  }
  await setupPromise;
  app(req, res);
};
