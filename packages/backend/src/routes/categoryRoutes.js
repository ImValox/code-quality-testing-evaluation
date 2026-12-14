const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');

router.get('/', auth, categoryController.getAllCategories);
router.get('/:id', auth, categoryController.getCategory);
router.post('/', auth, requireRole('admin'), categoryController.createCategory);
router.put('/:id', auth, requireRole('admin'), categoryController.updateCategory);
router.delete('/:id', auth, requireRole('admin'), categoryController.deleteCategory);

module.exports = router;
