const express = require('express');
const productController = require('../controllers/productController');
const { auth } = require('../middleware/auth');
const { adminAuth } = require('../middleware/adminAuth');
const {
  validateProductCreation,
  validateProductUpdate,
  validateProductId,
  validateProductSlug,
  validateProductQuery,
  validateStockUpdate,
} = require('../middleware/productValidation');

const router = express.Router();

// Public routes (no authentication required)
router.get(
  '/',
  validateProductQuery,
  productController.getAllProducts
);

router.get(
  '/stats',
  productController.getProductStats
);

router.get(
  '/featured',
  productController.getFeaturedProducts
);

router.get(
  '/new',
  productController.getNewArrivals
);

router.get(
  '/bestsellers',
  productController.getBestSellers
);

router.get(
  '/brand/:brandId',
  productController.getProductsByBrand
);

router.get(
  '/category/:categoryId',
  productController.getProductsByCategory
);

router.get(
  '/slug/:slug',
  validateProductSlug,
  productController.getProductBySlug
);

router.get(
  '/:id',
  validateProductId,
  productController.getProductById
);

// Protected routes (Admin only)
router.use(auth);
router.use(adminAuth);

router.post(
  '/',
  validateProductCreation,
  productController.createProduct
);

router.put(
  '/:id',
  validateProductUpdate,
  productController.updateProduct
);

router.delete(
  '/:id',
  validateProductId,
  productController.deleteProduct
);

router.put(
  '/:id/deactivate',
  validateProductId,
  productController.deactivateProduct
);

router.put(
  '/:id/restore',
  validateProductId,
  productController.restoreProduct
);

router.put(
  '/:id/stock',
  validateStockUpdate,
  productController.updateStock
);

router.put(
  '/bestsellers/update',
  productController.updateBestSellers
);

module.exports = router;

