const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

// To'liq katalog: Admin API orqali import qilinganda prisma/books.json fayliga saqlanadi
const BOOKS_FILE = path.join(__dirname, 'books.json');

// books.json bo'lmasa, baza bo'sh qolmasligi uchun boshlang'ich kitoblar
const fallbackBooks = [
  {
    name: '«Тафсири Ҳилол» 6 жилд',
    author: 'Шайх Муҳаммад Содиқ Муҳаммад Юсуф',
    category: 'Қуръони Карим',
    imageUrl: 'https://hilolnashr.uz/image/cache/catalog/TH_yashil_korobka_web-500x800w.jpg',
    description: 'Шайх Муҳаммад Содиқ Муҳаммад Юсуф ҳазратларининг қаламларига мансуб олти жилдлик «Тафсири Ҳилол»нинг иккинчи нашри.',
    ingredients: [],
    oldPrice: null,
    newPrice: 798000,
  },
  {
    name: '«Руҳий тарбия» 1, 2, 3-жузлар',
    author: 'Шайх Муҳаммад Содиқ Муҳаммад Юсуф',
    category: 'Шайх Муҳаммад Содиқ асарлари',
    imageUrl: 'https://hilolnashr.uz/image/cache/catalog/boshqa-kitoblar/Ruhiy-tarbiya-500x800w.jpg',
    description: 'Шайх Муҳаммад Содиқ Муҳаммад Юсуф ҳазратларининг уч жилдлик «Руҳий тарбия» тўплами.',
    ingredients: [],
    oldPrice: null,
    newPrice: 259000,
  },
  {
    name: 'Бахтиёр оила',
    author: 'Шайх Муҳаммад Содиқ Муҳаммад Юсуф',
    category: 'Шайх Муҳаммад Содиқ асарлари',
    imageUrl: 'https://hilolnashr.uz/image/cache/catalog/Baxtiyor_oila_front-500x800w.jpg',
    description: 'Ислом динининг оилавий муносабатларга оид аҳкомларининг кенг ва батафсил шарҳи.',
    ingredients: [],
    oldPrice: null,
    newPrice: 78000,
  },
  {
    name: 'Иймон',
    author: 'Шайх Муҳаммад Содиқ Муҳаммад Юсуф',
    category: 'Шайх Муҳаммад Содиқ асарлари',
    imageUrl: 'https://hilolnashr.uz/image/cache/catalog/001-Kitoblar/001_hilol_nashr/001_diniy/2023/iymon-new2023-web-500x800w.jpg',
    description: 'Исломнинг тамал тоши – иймон жавҳарига бағишланган асар.',
    ingredients: [],
    oldPrice: null,
    newPrice: 54000,
  },
];

function loadBooks() {
  try {
    const list = JSON.parse(fs.readFileSync(BOOKS_FILE, 'utf8'));
    if (Array.isArray(list) && list.length) return list;
  } catch {
    /* fayl yo'q yoki buzilgan */
  }
  return fallbackBooks;
}

async function seedProducts(prisma, { force = false } = {}) {
  const count = await prisma.product.count();
  if (count > 0 && !force) return 0;
  const books = loadBooks();
  if (force) await prisma.product.deleteMany({});
  await prisma.product.createMany({ data: books });
  return books.length;
}

module.exports = { seedProducts, loadBooks };

if (require.main === module) {
  const prisma = new PrismaClient();
  const force = process.argv.includes('--force');
  seedProducts(prisma, { force })
    .then((n) => {
      console.log(n ? `✅ Bazaga ${n} ta kitob yozildi` : "ℹ️ Bazada kitoblar allaqachon bor, seed o'tkazib yuborildi");
    })
    .catch((err) => {
      console.error('❌ Seed xatosi:', err);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
