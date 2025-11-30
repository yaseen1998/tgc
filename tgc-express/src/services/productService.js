const prisma = require('../db/prisma');

async function createProduct(payload) {
  const { name, price, taxAmount, discountAmount, active, variants } = payload;
  if (!name || typeof price !== 'number') {
    const err = new Error('Invalid payload: "name" and numeric "price" are required');
    err.status = 400;
    throw err;
  }
  const tax = taxAmount !== undefined ? taxAmount : 0;
  const discount = discountAmount !== undefined ? discountAmount : 0;
  if (tax < 0 || tax > 100 || discount < 0 || discount > 100) {
    const err = new Error('taxAmount and discountAmount must be between 0 and 100');
    err.status = 400;
    throw err;
  }
  return prisma.product.create({
    data: {
      name,
      price,
      taxAmount: tax,
      discountAmount: discount,
      active: active !== undefined ? active : true,
      variants: {
        create: (variants || []).map((variant) => ({
          name: variant.name,
          active: variant.active !== undefined ? variant.active : true,
          options: {
            create: (variant.options || []).map((option) => ({
              name: option.name,
              extraPrice: option.extra_price,
              active: option.active !== undefined ? option.active : true,
            })),
          },
        })),
      },
    },
    include: {
      variants: { include: { options: true } },
    },
  });
}

async function getProductsService() {
  return prisma.product.findMany({
    select: { id: true, name: true, price: true, taxAmount: true, discountAmount: true, active: true, createdAt: true, updatedAt: true },
    orderBy: { createdAt: 'desc' },
  });
}

async function getProductById(id) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: { variants: { include: { options: true } } },
  });
  if (!product) {
    const err = new Error('Product not found');
    err.status = 404;
    throw err;
  }
  return product;
}

async function updateProduct(id, payload) {
  // Require full payload (name, price, active, variants with options)
  const { name, price, taxAmount, discountAmount, active, variants } = payload || {};
  if (!name || typeof price !== 'number' || !Array.isArray(variants)) {
    const err = new Error('Invalid payload: send full product with name, numeric price, and variants[]');
    err.status = 400;
    throw err;
  }
  const tax = taxAmount !== undefined ? taxAmount : 0;
  const discount = discountAmount !== undefined ? discountAmount : 0;
  if (tax < 0 || tax > 100 || discount < 0 || discount > 100) {
    const err = new Error('taxAmount and discountAmount must be between 0 and 100');
    err.status = 400;
    throw err;
  }

  return prisma.$transaction(async (tx) => {
    // Ensure product exists first
    const existing = await tx.product.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      const err = new Error('Product not found');
      err.status = 404;
      throw err;
    }

    // Remove all existing variants (options cascade delete)
    await tx.variant.deleteMany({ where: { productId: id } });

    // Update top-level fields and recreate variants/options
    const updated = await tx.product.update({
      where: { id },
      data: {
        name,
        price,
        taxAmount: tax,
        discountAmount: discount,
        active: active !== undefined ? active : true,
        variants: {
          create: variants.map((variant) => ({
            name: variant.name,
            active: variant.active !== undefined ? variant.active : true,
            options: {
              create: (variant.options || []).map((option) => ({
                name: option.name,
                extraPrice: option.extra_price,
                active: option.active !== undefined ? option.active : true,
              })),
            },
          })),
        },
      },
      include: { variants: { include: { options: true } } },
    });

    return updated;
  });
}

async function deleteProduct(id) {
  try {
    await prisma.product.delete({ where: { id } });
  } catch (e) {
    // Prisma throws P2025 if not found
    throw e;
  }
}

module.exports = { createProduct, getProductsService, getProductById, updateProduct, deleteProduct };
