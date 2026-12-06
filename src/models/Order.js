const prisma = require('../database/connection');

const userFields = { select: { id: true, name: true, phone: true, telegramId: true } };

const Order = {
  create(data) {
    return prisma.order.create({ data });
  },

  findByUserId(userId) {
    return prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  },

  findAll() {
    return prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: userFields },
      take: 500,
    });
  },

  updateStatus(id, status) {
    return prisma.order.update({
      where: { id },
      data: { status },
      include: { user: userFields },
    });
  },
};

module.exports = Order;
