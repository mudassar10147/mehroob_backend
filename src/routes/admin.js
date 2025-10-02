const express = require('express');
const adminController = require('../controllers/adminController');
const { adminAuth, checkAdminStatus } = require('../middleware/adminAuth');
const {
  validateUserLogin,
  validateUserRegistration,
  validateUserUpdate,
} = require('../middleware/validation');

const router = express.Router();

// Public admin routes
router.post('/login', validateUserLogin, adminController.adminLogin);

// Protected admin routes (require admin authentication)
router.use(adminAuth);
router.use(checkAdminStatus);

// Admin profile and dashboard
router.get('/profile', adminController.getAdminProfile);
router.get('/dashboard/stats', adminController.getDashboardStats);
router.post('/logout-all', adminController.adminLogoutAll);

// User management
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUserDetails);
router.put('/users/:id/status', adminController.updateUserStatus);
router.delete('/users/:id', adminController.deleteUser);

// Admin management
router.post('/create-admin', validateUserRegistration, adminController.createAdmin);

module.exports = router;
