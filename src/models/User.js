const prisma = require('../database/connection');

function displayName(tgUser) {
  const full = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ').trim();
  return full || tgUser.username || 'Mijoz';
}

const User = {
  findByTelegramId(telegramId) {
    return prisma.user.findUnique({ where: { telegramId: BigInt(telegramId) } });
  },

  upsertFromTelegram(tgUser) {
    const name = displayName(tgUser);
    return prisma.user.upsert({
      where: { telegramId: BigInt(tgUser.id) },
      update: { name },
      create: { telegramId: BigInt(tgUser.id), name },
    });
  },

  savePhone(tgUser, phone) {
    const name = displayName(tgUser);
    return prisma.user.upsert({
      where: { telegramId: BigInt(tgUser.id) },
      update: { phone, name },
      create: { telegramId: BigInt(tgUser.id), name, phone },
    });
  },

  updatePhone(userId, phone) {
    return prisma.user.update({ where: { id: userId }, data: { phone } });
  },
};

module.exports = User;
