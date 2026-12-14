const express = require('express');
const router = express.Router();
const logger = require('../config/logger');
const productController = require('../controllers/productController');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');

router.get('/products', auth, productController.getAllProducts);
router.post('/products', auth, requireRole('admin'), productController.createProduct);
router.get('/products/:id', auth, productController.getProduct);
router.patch('/products/:id/stock', auth, requireRole('admin'), productController.updateStock);

router.use((err, req, res, _next) => {
  logger.error(err);
  res.status(500).json({ error: 'Something went wrong!' });
});

module.exports = router;
