const botController = require('../controllers/botController');

module.exports = function registerBotRoutes(bot) {
  bot.command('start', botController.start);
  bot.command('menu', botController.menu);
  bot.on('message:contact', botController.contact);
  bot.on('message', botController.fallback);

  bot.catch((err) => {
    console.error('⚠️ Bot xatosi:', err.error?.message || err.message || err);
  });
};
