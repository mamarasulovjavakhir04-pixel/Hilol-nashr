// Kompyuterda (localhost) ishga tushirish
const config = require('./config/default');
const prisma = require('./database/connection');
const bot = require('./core/bot');
const app = require('./app');
const { seedProducts } = require('../prisma/seed');

async function setupBot() {
  await bot.api.setMyCommands([
    { command: 'start', description: 'Botni ishga tushirish' },
    { command: 'menu', description: 'Kitoblar katalogini ochish' },
  ]);

  if (config.isWebAppReady) {
    await bot.api.setChatMenuButton({
      menu_button: { type: 'web_app', text: '📚 Kitoblar', web_app: { url: config.webAppUrl } },
    });
  } else {
    await bot.api.setChatMenuButton({ menu_button: { type: 'default' } });
    console.warn("⚠️  WEBAPP_URL hali kiritilmagan (yoki https emas). Mini App tugmasi ishlamaydi.");
  }

  bot
    .start({
      drop_pending_updates: true,
      onStart: (me) => console.log(`🤖 Bot ishga tushdi: https://t.me/${me.username}`),
    })
    .catch((err) => console.error('❌ Bot to‘xtadi:', err.message));
}

async function main() {
  await prisma.$connect();
  console.log("🗄️  Ma'lumotlar bazasiga ulandi");

  const created = await seedProducts(prisma);
  if (created) console.log(`📚 Baza bo'sh edi — ${created} ta kitob qo'shildi`);

  app.listen(config.port, () => {
    console.log(`🚀 API ishlayapti: http://localhost:${config.port}`);
    if (config.isWebAppReady) console.log(`📱 Mini App manzili: ${config.webAppUrl}`);
  });

  try {
    await setupBot();
  } catch (err) {
    console.error("❌ Botni ishga tushirib bo'lmadi. BOT_TOKEN to'g'riligini tekshiring:", err.message);
  }
}

async function shutdown() {
  console.log("\n👋 To'xtatilmoqda...");
  try {
    await bot.stop();
  } catch {
    /* bot ishlamagan bo'lishi mumkin */
  }
  await prisma.$disconnect();
  process.exit(0);
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

main().catch(async (err) => {
  console.error('❌ Ishga tushirishda xatolik:', err.message);
  await prisma.$disconnect();
  process.exit(1);
});
