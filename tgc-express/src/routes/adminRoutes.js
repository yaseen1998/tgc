const express = require('express');
const { postProduct, getProducts, getProduct, patchProduct, removeProduct } = require('../controllers/adminController');

const router = express.Router();

router.get('/products', getProducts); // basic info only
router.get('/products/:id', getProduct); // full info with variants/options
router.post('/products', postProduct);
router.patch('/products/:id', patchProduct);
router.delete('/products/:id', removeProduct);

module.exports = router;
