const express = require('express');
const { getActiveProducts, getActiveProduct } = require('../controllers/clientController');

const router = express.Router();

router.get('/products', getActiveProducts);
router.get('/products/:id', getActiveProduct);

module.exports = router;
