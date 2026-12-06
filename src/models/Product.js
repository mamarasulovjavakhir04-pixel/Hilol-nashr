const prisma = require('../database/connection');

const Product = {
  findAll() {
    return prisma.product.findMany({ orderBy: { id: 'asc' } });
  },

  findById(id) {
    return prisma.product.findUnique({ where: { id } });
  },

  findByIds(ids) {
    return prisma.product.findMany({ where: { id: { in: ids } } });
  },

  create(data) {
    return prisma.product.create({ data });
  },

  update(id, data) {
    return prisma.product.update({ where: { id }, data });
  },

  remove(id) {
    return prisma.product.delete({ where: { id } });
  },

  async replaceAll(list) {
    const [, created] = await prisma.$transaction([
      prisma.product.deleteMany({}),
      prisma.product.createMany({ data: list }),
    ]);
    return created.count;
  },
};

module.exports = Product;
