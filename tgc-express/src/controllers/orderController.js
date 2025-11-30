const { createOrderProduct, updateOrderProduct, deleteOrderProduct, getFirstOrder } = require('../services/orderService');

async function postOrderProduct(req, res, next) {
  try {
    const result = await createOrderProduct(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

async function putOrderProduct(req, res, next) {
  try {
    const result = await updateOrderProduct(req.params.productId, req.body);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

async function removeOrderProduct(req, res, next) {
  try {
    const result = await deleteOrderProduct(req.params.productId);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

async function getOrder(req, res, next) {
  try {
    const result = await getFirstOrder();
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

module.exports = { postOrderProduct, putOrderProduct, removeOrderProduct, getOrder };
