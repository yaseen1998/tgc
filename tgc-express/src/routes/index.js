const express = require('express');
const adminRoutes = require('./adminRoutes');
const clientRoutes = require('./clientRoutes');
const orderRoutes = require('./orderRoutes');

const router = express.Router();

router.use('/admin', adminRoutes);
router.use('/client', clientRoutes);
router.use('/client', orderRoutes);

module.exports = router;
