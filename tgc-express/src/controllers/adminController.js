const { createProduct, getProductsService, getProductById, updateProduct, deleteProduct } = require('../services/productService');

async function postProduct(req, res, next) {
  try {
    const product = await createProduct(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

async function getProducts(req, res, next) {
  try {
    const products = await getProductsService();
    res.json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
}

async function getProduct(req, res, next) {
  try {
    const product = await getProductById(req.params.id);
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

async function patchProduct(req, res, next) {
  try {
    const product = await updateProduct(req.params.id, req.body);
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

async function removeProduct(req, res, next) {
  try {
    await deleteProduct(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = { postProduct, getProducts, getProduct, patchProduct, removeProduct };
