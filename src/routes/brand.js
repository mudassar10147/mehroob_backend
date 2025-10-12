const express = require('express');
const brandController = require('../controllers/brandController');
const { auth } = require('../middleware/auth');
const { adminAuth } = require('../middleware/adminAuth');
const {
  validateBrandCreation,
  validateBrandUpdate,
  validateBrandId,
  validateBrandSlug,
  validateBrandQuery,
} = require('../middleware/brandValidation');

const router = express.Router();

// Public routes (no authentication required)
router.get(
  '/',
  validateBrandQuery,
  brandController.getAllBrands
);

router.get(
  '/stats',
  brandController.getBrandStats
);

router.get(
  '/slug/:slug',
  validateBrandSlug,
  brandController.getBrandBySlug
);

router.get(
  '/:id',
  validateBrandId,
  brandController.getBrandById
);

// Protected routes (Admin only)
router.use(auth);
router.use(adminAuth);

router.post(
  '/',
  validateBrandCreation,
  brandController.createBrand
);

router.put(
  '/:id',
  validateBrandUpdate,
  brandController.updateBrand
);

router.delete(
  '/:id',
  validateBrandId,
  brandController.deleteBrand
);

router.delete(
  '/:id/hard',
  validateBrandId,
  brandController.hardDeleteBrand
);

router.put(
  '/:id/restore',
  validateBrandId,
  brandController.restoreBrand
);

module.exports = router;

