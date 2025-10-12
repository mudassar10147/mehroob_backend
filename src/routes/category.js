const express = require('express');
const categoryController = require('../controllers/categoryController');
const { auth } = require('../middleware/auth');
const { adminAuth } = require('../middleware/adminAuth');
const {
  validateCategoryCreation,
  validateCategoryUpdate,
  validateCategoryId,
  validateCategorySlug,
  validateCategoryQuery,
} = require('../middleware/categoryValidation');

const router = express.Router();

// Public routes (no authentication required)
router.get(
  '/',
  validateCategoryQuery,
  categoryController.getAllCategories
);

router.get(
  '/stats',
  categoryController.getCategoryStats
);

router.get(
  '/main',
  categoryController.getMainCategories
);

router.get(
  '/hierarchy',
  categoryController.getCategoryHierarchy
);

router.get(
  '/slug/:slug',
  validateCategorySlug,
  categoryController.getCategoryBySlug
);

router.get(
  '/:id/subcategories',
  validateCategoryId,
  categoryController.getSubcategories
);

router.get(
  '/:id',
  validateCategoryId,
  categoryController.getCategoryById
);

// Protected routes (Admin only)
router.use(auth);
router.use(adminAuth);

router.post(
  '/',
  validateCategoryCreation,
  categoryController.createCategory
);

router.put(
  '/:id',
  validateCategoryUpdate,
  categoryController.updateCategory
);

router.delete(
  '/:id',
  validateCategoryId,
  categoryController.deleteCategory
);

router.put(
  '/:id/deactivate',
  validateCategoryId,
  categoryController.softDeleteCategory
);

router.put(
  '/:id/restore',
  validateCategoryId,
  categoryController.restoreCategory
);

module.exports = router;

