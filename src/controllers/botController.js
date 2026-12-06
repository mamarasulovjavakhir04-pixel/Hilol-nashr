const { InlineKeyboard, Keyboard } = require('grammy');
const bot = require('../core/bot');
const config = require('../config/default');
const User = require('../models/User');

const formatPrice = (n) => `${Number(n || 0).toLocaleString('en-US')} so'm`;

const escapeHtml = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

function menuKeyboard() {
  return new InlineKeyboard().webApp('📚 Kitoblar katalogi', config.webAppUrl);
}

async function sendMenu(ctx, name) {
  if (!config.isWebAppReady) {
    return ctx.reply(
      "⚠️ Mini App manzili hali sozlanmagan.\n\n.env faylidagi WEBAPP_URL qatoriga ngrok bergan https manzilni yozing va backendni qayta ishga tushiring.",
      { reply_markup: { remove_keyboard: true } },
    );
  }
  return ctx.reply(
    `📚 ${name}, «Hilol Nashr» kitoblari sizni kutmoqda!\n\nKatalogni ochish uchun pastdagi tugmani bosing.`,
    { reply_markup: menuKeyboard() },
  );
}

async function start(ctx) {
  const user = await User.upsertFromTelegram(ctx.from);

  if (!user.phone) {
    const keyboard = new Keyboard().requestContact('📱 Telefon raqamni yuborish').resized().oneTime();
    return ctx.reply(
      `Assalomu alaykum, ${user.name}! 👋\n\nKitob buyurtma qilish uchun avval telefon raqamingizni yuboring. Kuryerimiz shu raqam orqali siz bilan bog'lanadi.`,
      { reply_markup: keyboard },
    );
  }

  return sendMenu(ctx, user.name);
}

async function menu(ctx) {
  const user = await User.upsertFromTelegram(ctx.from);
  return sendMenu(ctx, user.name);
}

async function contact(ctx) {
  const c = ctx.message.contact;
  if (c.user_id !== ctx.from.id) {
    return ctx.reply("Iltimos, pastdagi tugma orqali o'zingizning raqamingizni yuboring 🙂");
  }

  const phone = c.phone_number.startsWith('+') ? c.phone_number : `+${c.phone_number}`;
  const user = await User.savePhone(ctx.from, phone);

  await ctx.reply('✅ Rahmat! Raqamingiz saqlandi.', { reply_markup: { remove_keyboard: true } });
  return sendMenu(ctx, user.name);
}

async function fallback(ctx) {
  const name = ctx.from?.first_name || 'Hurmatli mijoz';
  return sendMenu(ctx, name);
}

/** Buyurtma qabul qilingani haqida mijozga xabar yuboradi */
async function notifyOrderAccepted(telegramId, order) {
  const items = Array.isArray(order.items) ? order.items : [];
  const lines = items.map(
    (i) => `• ${escapeHtml(i.name)} × ${i.quantity} — ${formatPrice(i.price * i.quantity)}`,
  );

  const text = [
    "Buyurtmangiz muvaffaqiyatli qabul qilindi! Kuryerimiz tez orada bog'lanadi 📚",
    '',
    `🧾 <b>Buyurtma #${order.id}</b>`,
    ...lines,
    '',
    `💰 <b>Jami: ${formatPrice(order.total)}</b>`,
    `📍 ${escapeHtml(order.location)}`,
  ].join('\n');

  await bot.api.sendMessage(telegramId.toString(), text, { parse_mode: 'HTML' });
}

module.exports = {
  start,
  menu,
  contact,
  fallback,
  notifyOrderAccepted,
};
