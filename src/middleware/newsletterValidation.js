const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }
  next();
};

// Newsletter subscription validation
const validateNewsletterSubscription = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters'),
  
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be between 1 and 50 characters'),
  
  body('preferences.frequency')
    .optional()
    .isIn(['daily', 'weekly', 'monthly'])
    .withMessage('Frequency must be daily, weekly, or monthly'),
  
  body('preferences.categories')
    .optional()
    .isArray()
    .withMessage('Categories must be an array'),
  
  body('preferences.categories.*')
    .optional()
    .isIn([
      'startup-updates',
      'product-news',
      'team-insights',
      'technology',
      'business-growth',
      'announcements',
      'tutorials',
      'case-studies',
      'industry-news',
      'weekly-reports'
    ])
    .withMessage('Invalid category'),
  
  body('preferences.notifications.newPosts')
    .optional()
    .isBoolean()
    .withMessage('newPosts notification must be a boolean'),
  
  body('preferences.notifications.weeklyDigest')
    .optional()
    .isBoolean()
    .withMessage('weeklyDigest notification must be a boolean'),
  
  body('preferences.notifications.productUpdates')
    .optional()
    .isBoolean()
    .withMessage('productUpdates notification must be a boolean'),
  
  body('preferences.notifications.companyNews')
    .optional()
    .isBoolean()
    .withMessage('companyNews notification must be a boolean'),
  
  body('source')
    .optional()
    .isIn(['website', 'landing-page', 'social-media', 'referral', 'manual', 'api'])
    .withMessage('Invalid subscription source'),
  
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage('Each tag must be between 1 and 30 characters'),
  
  handleValidationErrors,
];

// Newsletter preferences update validation
const validateNewsletterPreferences = [
  body('preferences.frequency')
    .optional()
    .isIn(['daily', 'weekly', 'monthly'])
    .withMessage('Frequency must be daily, weekly, or monthly'),
  
  body('preferences.categories')
    .optional()
    .isArray()
    .withMessage('Categories must be an array'),
  
  body('preferences.categories.*')
    .optional()
    .isIn([
      'startup-updates',
      'product-news',
      'team-insights',
      'technology',
      'business-growth',
      'announcements',
      'tutorials',
      'case-studies',
      'industry-news',
      'weekly-reports'
    ])
    .withMessage('Invalid category'),
  
  body('preferences.notifications.newPosts')
    .optional()
    .isBoolean()
    .withMessage('newPosts notification must be a boolean'),
  
  body('preferences.notifications.weeklyDigest')
    .optional()
    .isBoolean()
    .withMessage('weeklyDigest notification must be a boolean'),
  
  body('preferences.notifications.productUpdates')
    .optional()
    .isBoolean()
    .withMessage('productUpdates notification must be a boolean'),
  
  body('preferences.notifications.companyNews')
    .optional()
    .isBoolean()
    .withMessage('companyNews notification must be a boolean'),
  
  handleValidationErrors,
];

// Email validation for resend verification
const validateEmail = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  handleValidationErrors,
];

// Bulk operations validation
const validateBulkOperations = [
  body('action')
    .isIn(['unsubscribe', 'resubscribe', 'updatePreferences'])
    .withMessage('Invalid bulk action'),
  
  body('subscriptionIds')
    .isArray({ min: 1 })
    .withMessage('Subscription IDs must be a non-empty array'),
  
  body('subscriptionIds.*')
    .isMongoId()
    .withMessage('Each subscription ID must be a valid MongoDB ObjectId'),
  
  body('data')
    .optional()
    .isObject()
    .withMessage('Data must be an object'),
  
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  validateNewsletterSubscription,
  validateNewsletterPreferences,
  validateEmail,
  validateBulkOperations,
};
