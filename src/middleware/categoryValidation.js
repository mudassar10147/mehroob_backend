const { body, param, query, validationResult } = require('express-validator');

// Validation middleware for creating a category
const validateCategoryCreation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Category name must be between 2 and 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),

  body('blogText')
    .optional()
    .trim()
    .isLength({ max: 10000 })
    .withMessage('Blog text cannot exceed 10000 characters'),

  body('parentCategory')
    .optional()
    .custom((value) => {
      if (value === null || value === '') return true;
      // Check if it's a valid MongoDB ObjectId
      if (!/^[0-9a-fA-F]{24}$/.test(value)) {
        throw new Error('Parent category must be a valid ObjectId');
      }
      return true;
    }),

  body('image')
    .optional()
    .trim()
    .isURL()
    .withMessage('Image must be a valid URL'),

  body('seoTitle')
    .optional()
    .trim()
    .isLength({ min: 10, max: 60 })
    .withMessage('SEO title must be between 10 and 60 characters'),

  body('seoDescription')
    .optional()
    .trim()
    .isLength({ min: 50, max: 160 })
    .withMessage('SEO description must be between 50 and 160 characters'),

  body('metaKeywords')
    .optional()
    .isArray()
    .withMessage('Meta keywords must be an array'),

  body('metaKeywords.*')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Each keyword must be between 2 and 50 characters'),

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

// Validation middleware for updating a category
const validateCategoryUpdate = [
  param('id')
    .isMongoId()
    .withMessage('Invalid category ID'),

  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Category name cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Category name must be between 2 and 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),

  body('blogText')
    .optional()
    .trim()
    .isLength({ max: 10000 })
    .withMessage('Blog text cannot exceed 10000 characters'),

  body('parentCategory')
    .optional()
    .custom((value) => {
      if (value === null || value === '') return true;
      // Check if it's a valid MongoDB ObjectId
      if (!/^[0-9a-fA-F]{24}$/.test(value)) {
        throw new Error('Parent category must be a valid ObjectId');
      }
      return true;
    }),

  body('image')
    .optional()
    .trim()
    .isURL()
    .withMessage('Image must be a valid URL'),

  body('seoTitle')
    .optional()
    .trim()
    .isLength({ min: 10, max: 60 })
    .withMessage('SEO title must be between 10 and 60 characters'),

  body('seoDescription')
    .optional()
    .trim()
    .isLength({ min: 50, max: 160 })
    .withMessage('SEO description must be between 50 and 160 characters'),

  body('metaKeywords')
    .optional()
    .isArray()
    .withMessage('Meta keywords must be an array'),

  body('metaKeywords.*')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Each keyword must be between 2 and 50 characters'),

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

// Validation for category ID parameter
const validateCategoryId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid category ID'),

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

// Validation for category slug parameter
const validateCategorySlug = [
  param('slug')
    .trim()
    .notEmpty()
    .withMessage('Category slug is required')
    .matches(/^[a-z0-9-]+$/)
    .withMessage('Category slug must contain only lowercase letters, numbers, and hyphens'),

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

// Validation for query parameters
const validateCategoryQuery = [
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

  query('isActive')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('isActive must be true or false'),

  query('parentCategory')
    .optional()
    .custom((value) => {
      if (value === 'null') return true;
      if (!/^[0-9a-fA-F]{24}$/.test(value)) {
        throw new Error('Parent category must be a valid ObjectId or "null"');
      }
      return true;
    }),

  query('sortBy')
    .optional()
    .isIn(['name', 'createdAt', 'updatedAt'])
    .withMessage('sortBy must be one of: name, createdAt, updatedAt'),

  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('sortOrder must be asc or desc'),

  query('includeSubcategories')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('includeSubcategories must be true or false'),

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

module.exports = {
  validateCategoryCreation,
  validateCategoryUpdate,
  validateCategoryId,
  validateCategorySlug,
  validateCategoryQuery,
};

