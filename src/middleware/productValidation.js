const { body, param, query, validationResult } = require('express-validator');

// Validation for creating a product
const validateProductCreation = [
  // Required fields
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ min: 2, max: 200 })
    .withMessage('Product name must be between 2 and 200 characters'),

  body('sku')
    .trim()
    .notEmpty()
    .withMessage('SKU is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('SKU must be between 2 and 50 characters'),

  body('brandId')
    .notEmpty()
    .withMessage('Brand is required')
    .isMongoId()
    .withMessage('Brand ID must be a valid MongoDB ObjectId'),

  // Accept either single categoryId or multiple categoryIds
  body('categoryId')
    .optional()
    .isMongoId()
    .withMessage('Category ID must be a valid MongoDB ObjectId'),
    
  body('categoryIds')
    .optional()
    .isArray({ min: 1 })
    .withMessage('Category IDs must be a non-empty array'),
    
  body('categoryIds.*')
    .optional()
    .isMongoId()
    .withMessage('Each category ID must be a valid MongoDB ObjectId'),
    
  // Ensure at least one category field is provided
  body()
    .custom((value) => {
      if (!value.categoryId && (!value.categoryIds || value.categoryIds.length === 0)) {
        throw new Error('Either categoryId or categoryIds (with at least one category) is required');
      }
      return true;
    }),

  body('price')
    .notEmpty()
    .withMessage('Price is required')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),

  body('stock')
    .notEmpty()
    .withMessage('Stock quantity is required')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer'),

  // Optional fields
  body('type')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Type cannot exceed 100 characters'),

  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),

  body('images.*')
    .optional()
    .trim()
    .isURL()
    .withMessage('Each image must be a valid URL'),

  body('thumbnail')
    .optional()
    .trim()
    .isURL()
    .withMessage('Thumbnail must be a valid URL'),

  body('video')
    .optional()
    .trim()
    .isURL()
    .withMessage('Video must be a valid URL'),

  body('shortDescription')
    .optional()
    .trim()
    .isLength({ max: 30 })
    .withMessage('Short description cannot exceed 30 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 600 })
    .withMessage('Description cannot exceed 600 characters'),

  body('longDescription')
    .optional()
    .trim()
    .isLength({ max: 3000 })
    .withMessage('Long description cannot exceed 3000 characters'),

  body('ingredients')
    .optional()
    .isArray()
    .withMessage('Ingredients must be an array'),

  body('howToUse')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('How to use cannot exceed 1000 characters'),

  body('skinType')
    .optional()
    .isArray()
    .withMessage('Skin type must be an array'),

  body('skinType.*')
    .optional()
    .isIn(['Oily', 'Dry', 'Combination', 'Sensitive', 'Normal', 'All'])
    .withMessage('Invalid skin type'),

  body('benefits')
    .optional()
    .isArray()
    .withMessage('Benefits must be an array'),

  body('countryOfOrigin')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Country of origin cannot exceed 100 characters'),

  body('discountPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Discount price must be a positive number'),

  body('discountPercent')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Discount percent must be between 0 and 100'),

  body('seoTitle')
    .optional()
    .trim()
    .isLength({ min: 30, max: 150 })
    .withMessage('SEO title must be between 30 and 150 characters'),

  body('seoDescription')
    .optional()
    .trim()
    .isLength({ min: 50, max: 1000 })
    .withMessage('SEO description must be between 50 and 1000 characters'),

  body('metaKeywords')
    .optional()
    .isArray()
    .withMessage('Meta keywords must be an array'),

  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),

  body('isFeatured')
    .optional()
    .isBoolean()
    .withMessage('isFeatured must be a boolean'),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),

  // Handle validation errors
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }
    next();
  },
];

// Validation for updating a product (all fields optional)
const validateProductUpdate = [
  param('id')
    .isMongoId()
    .withMessage('Invalid product ID'),

  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Product name must be between 2 and 200 characters'),

  body('sku')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('SKU must be between 2 and 50 characters'),

  body('brandId')
    .optional()
    .isMongoId()
    .withMessage('Brand ID must be a valid MongoDB ObjectId'),

  body('categoryId')
    .optional()
    .isMongoId()
    .withMessage('Category ID must be a valid MongoDB ObjectId'),
    
  body('categoryIds')
    .optional()
    .isArray({ min: 1 })
    .withMessage('Category IDs must be a non-empty array'),
    
  body('categoryIds.*')
    .optional()
    .isMongoId()
    .withMessage('Each category ID must be a valid MongoDB ObjectId'),

  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),

  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer'),

  // Handle validation errors
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }
    next();
  },
];

// Validation for product ID parameter
const validateProductId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid product ID'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }
    next();
  },
];

// Validation for product slug parameter
const validateProductSlug = [
  param('slug')
    .trim()
    .notEmpty()
    .withMessage('Product slug is required')
    .matches(/^[a-z0-9-]+$/)
    .withMessage('Product slug must contain only lowercase letters, numbers, and hyphens'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }
    next();
  },
];

// Validation for query parameters
const validateProductQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('search')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters'),

  query('brandId')
    .optional()
    .isMongoId()
    .withMessage('Brand ID must be a valid MongoDB ObjectId'),

  query('categoryId')
    .optional()
    .isMongoId()
    .withMessage('Category ID must be a valid MongoDB ObjectId'),
    
  query('categoryIds')
    .optional()
    .custom((value) => {
      if (Array.isArray(value)) {
        return value.every(id => /^[0-9a-fA-F]{24}$/.test(id));
      }
      return true;
    })
    .withMessage('Category IDs must be an array of valid MongoDB ObjectIds'),

  query('minPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Min price must be a positive number'),

  query('maxPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Max price must be a positive number'),

  query('skinType')
    .optional()
    .isIn(['Oily', 'Dry', 'Combination', 'Sensitive', 'Normal', 'All'])
    .withMessage('Invalid skin type'),

  query('sortBy')
    .optional()
    .isIn(['name', 'price', 'createdAt', 'sold', 'averageRating'])
    .withMessage('Invalid sort field'),

  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }
    next();
  },
];

// Validation for stock update
const validateStockUpdate = [
  param('id')
    .isMongoId()
    .withMessage('Invalid product ID'),

  body('stock')
    .notEmpty()
    .withMessage('Stock quantity is required')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }
    next();
  },
];

module.exports = {
  validateProductCreation,
  validateProductUpdate,
  validateProductId,
  validateProductSlug,
  validateProductQuery,
  validateStockUpdate,
};

