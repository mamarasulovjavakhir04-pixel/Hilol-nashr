const { PrismaClient } = require('@prisma/client');

// Telegram ID'lar BigInt bo'lgani uchun JSON javoblarda matnga aylantiramiz
if (!BigInt.prototype.toJSON) {
  // eslint-disable-next-line no-extend-native
  BigInt.prototype.toJSON = function toJSON() {
    return this.toString();
  };
}

const prisma = new PrismaClient();

module.exports = prisma;
