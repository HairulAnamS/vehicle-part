const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/profile', auth, authController.getProfile);
router.put('/profile', auth, authController.updateProfile);
router.put('/password', auth, authController.changePassword);
router.get('/users', auth, adminAuth, authController.getAllUsers);
router.delete('/users/:id', auth, adminAuth, authController.deleteUser);

module.exports = router;
