const { body, param, query, validationResult } = require('express-validator');

// Validation middleware for creating a brand
const validateBrandCreation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Brand name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Brand name must be between 2 and 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('blogDescription')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Blog description cannot exceed 5000 characters'),

  body('logo')
    .optional()
    .trim()
    .isURL()
    .withMessage('Logo must be a valid URL'),

  body('bannerImage')
    .optional()
    .trim()
    .isURL()
    .withMessage('Banner image must be a valid URL'),

  body('website')
    .optional()
    .trim()
    .isURL()
    .withMessage('Website must be a valid URL'),

  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Email must be valid'),

  body('phone')
    .optional()
    .trim()
    .matches(/^[+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/)
    .withMessage('Phone number must be valid'),

  body('address')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Address cannot exceed 500 characters'),

  body('socialLinks')
    .optional()
    .isObject()
    .withMessage('Social links must be an object'),

  body('socialLinks.facebook')
    .optional()
    .trim()
    .isURL()
    .withMessage('Facebook link must be a valid URL'),

  body('socialLinks.instagram')
    .optional()
    .trim()
    .isURL()
    .withMessage('Instagram link must be a valid URL'),

  body('socialLinks.twitter')
    .optional()
    .trim()
    .isURL()
    .withMessage('Twitter link must be a valid URL'),

  body('socialLinks.youtube')
    .optional()
    .trim()
    .isURL()
    .withMessage('YouTube link must be a valid URL'),

  body('socialLinks.linkedin')
    .optional()
    .trim()
    .isURL()
    .withMessage('LinkedIn link must be a valid URL'),

  body('socialLinks.tiktok')
    .optional()
    .trim()
    .isURL()
    .withMessage('TikTok link must be a valid URL'),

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

// Validation middleware for updating a brand
const validateBrandUpdate = [
  param('id')
    .isMongoId()
    .withMessage('Invalid brand ID'),

  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Brand name cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Brand name must be between 2 and 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('blogDescription')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Blog description cannot exceed 5000 characters'),

  body('logo')
    .optional()
    .trim()
    .isURL()
    .withMessage('Logo must be a valid URL'),

  body('bannerImage')
    .optional()
    .trim()
    .isURL()
    .withMessage('Banner image must be a valid URL'),

  body('website')
    .optional()
    .trim()
    .isURL()
    .withMessage('Website must be a valid URL'),

  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Email must be valid'),

  body('phone')
    .optional()
    .trim()
    .matches(/^[+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/)
    .withMessage('Phone number must be valid'),

  body('address')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Address cannot exceed 500 characters'),

  body('socialLinks')
    .optional()
    .isObject()
    .withMessage('Social links must be an object'),

  body('socialLinks.facebook')
    .optional()
    .trim()
    .isURL()
    .withMessage('Facebook link must be a valid URL'),

  body('socialLinks.instagram')
    .optional()
    .trim()
    .isURL()
    .withMessage('Instagram link must be a valid URL'),

  body('socialLinks.twitter')
    .optional()
    .trim()
    .isURL()
    .withMessage('Twitter link must be a valid URL'),

  body('socialLinks.youtube')
    .optional()
    .trim()
    .isURL()
    .withMessage('YouTube link must be a valid URL'),

  body('socialLinks.linkedin')
    .optional()
    .trim()
    .isURL()
    .withMessage('LinkedIn link must be a valid URL'),

  body('socialLinks.tiktok')
    .optional()
    .trim()
    .isURL()
    .withMessage('TikTok link must be a valid URL'),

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

// Validation for brand ID parameter
const validateBrandId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid brand ID'),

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

// Validation for brand slug parameter
const validateBrandSlug = [
  param('slug')
    .trim()
    .notEmpty()
    .withMessage('Brand slug is required')
    .matches(/^[a-z0-9-]+$/)
    .withMessage('Brand slug must contain only lowercase letters, numbers, and hyphens'),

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
const validateBrandQuery = [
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

  query('sortBy')
    .optional()
    .isIn(['name', 'createdAt', 'updatedAt'])
    .withMessage('sortBy must be one of: name, createdAt, updatedAt'),

  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('sortOrder must be asc or desc'),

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
  validateBrandCreation,
  validateBrandUpdate,
  validateBrandId,
  validateBrandSlug,
  validateBrandQuery,
};

