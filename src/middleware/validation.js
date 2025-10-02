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

// Common validation rules
const validateEmail = () => body('email').isEmail().normalizeEmail();
const validatePassword = () => body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long');
const validateName = () => body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters long');

// User registration validation
const validateUserRegistration = [
  validateName(),
  validateEmail(),
  validatePassword(),
  body('role').optional().isIn(['user', 'admin']).withMessage('Role must be either user or admin'),
  handleValidationErrors,
];

// User login validation
const validateUserLogin = [
  validateEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors,
];

// User update validation
const validateUserUpdate = [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters long'),
  body('email').optional().isEmail().normalizeEmail(),
  body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  validateEmail,
  validatePassword,
  validateName,
  validateUserRegistration,
  validateUserLogin,
  validateUserUpdate,
};
