const express = require('express');
const newsletterController = require('../controllers/newsletterController');
const { auth, authorize } = require('../middleware/auth');
const { adminAuth } = require('../middleware/adminAuth');
const {
  validateNewsletterSubscription,
  validateNewsletterPreferences,
  validateEmail,
  validateBulkOperations,
} = require('../middleware/newsletterValidation');

const router = express.Router();

// Public routes (no authentication required)
router.post('/subscribe', validateNewsletterSubscription, newsletterController.subscribe);
router.get('/verify/:token', newsletterController.verifySubscription);
router.get('/unsubscribe/:token', newsletterController.unsubscribe);
router.get('/status/:email', newsletterController.getSubscriptionStatus);
router.put('/preferences/:email', validateNewsletterPreferences, newsletterController.updatePreferences);
router.post('/resend-verification', validateEmail, newsletterController.resendVerification);

// Protected routes (require authentication)
router.use(auth);

// User-specific newsletter routes
router.get('/my-subscriptions', newsletterController.getAllSubscriptions);

// Admin-only routes (require admin authentication)
router.use(adminAuth);

// Admin newsletter management
router.get('/admin/subscriptions', newsletterController.getAllSubscriptions);
router.get('/admin/stats', newsletterController.getSubscriptionStats);
router.get('/admin/export', newsletterController.exportSubscribers);
router.delete('/admin/subscriptions/:id', newsletterController.deleteSubscription);
router.post('/admin/bulk-update', validateBulkOperations, newsletterController.bulkUpdate);

module.exports = router;
