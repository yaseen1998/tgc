const prisma = require('../db/prisma');

async function listActiveProducts() {
  return prisma.product.findMany({
    where: { active: true },
    select: { id: true, name: true, price: true, taxAmount: true, discountAmount: true, active: true },
    orderBy: { name: 'asc' },
  });
}

async function getActiveProductById(id) {
  const product = await prisma.product.findFirst({
    where: { id, active: true },
    select: {
      id: true,
      name: true,
      price: true,
      taxAmount: true,
      discountAmount: true,
      variants: {
        where: { active: true },
        select: {
          id: true,
          name: true,
          options: {
            where: { active: true },
            select: { id: true, name: true, extraPrice: true },
          },
        },
      },
    },
  });
  if (!product) {
    const err = new Error('Product not found or inactive');
    err.status = 404;
    throw err;
  }
  return product;
}

module.exports = { listActiveProducts, getActiveProductById };
