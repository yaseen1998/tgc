const { listActiveProducts, getActiveProductById } = require('../services/clientService');

async function getActiveProducts(req, res, next) {
  try {
    const products = await listActiveProducts();
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
}

async function getActiveProduct(req, res, next) {
  try {
    const product = await getActiveProductById(req.params.id);
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
}

module.exports = { getActiveProducts, getActiveProduct };
