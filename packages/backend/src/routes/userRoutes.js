const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');

router.post('/register', userController.registerUser);
router.post('/login', userController.loginUser);

router.get('/users', auth, requireRole('admin'), userController.getAllUsers);
router.get('/similar-usernames', auth, requireRole('admin'), userController.findSimilarUsernames);

module.exports = router;
