const express = require('express');
const { postOrderProduct, putOrderProduct, removeOrderProduct, getOrder } = require('../controllers/orderController');

const router = express.Router();

router.post('/order/product', postOrderProduct);
router.put('/order/product/:productId', putOrderProduct);
router.delete('/order/product/:productId', removeOrderProduct);
router.get('/order', getOrder);

module.exports = router;
