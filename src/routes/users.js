const express = require('express');
const userController = require('../controllers/userController');
const { auth, authorize } = require('../middleware/auth');
const { validateUserUpdate } = require('../middleware/validation');

const router = express.Router();

// All routes require authentication
router.use(auth);

// User profile routes
router.get('/profile', userController.getProfile);
router.put('/profile/:id', validateUserUpdate, userController.updateProfile);
router.put('/profile/:id/password', userController.updatePassword);

// Admin only routes
router.use(authorize('admin'));

router.get('/', userController.getUsers);
router.get('/stats', userController.getUserStats);
router.get('/:id', userController.getUserById);
router.put('/:id', validateUserUpdate, userController.updateProfile);
router.delete('/:id', userController.deleteUser);
router.put('/:id/deactivate', userController.deactivateUser);
router.put('/:id/activate', userController.activateUser);

module.exports = router;
