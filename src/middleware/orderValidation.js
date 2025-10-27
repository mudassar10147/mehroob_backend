const Joi = require('joi');

// Validation schema for placing an order
const placeOrderSchema = Joi.object({
  orderItems: Joi.array()
    .items(
      Joi.object({
        product: Joi.string()
          .required()
          .regex(/^[0-9a-fA-F]{24}$/)
          .messages({
            'string.pattern.base': 'Product ID must be a valid MongoDB ObjectId',
            'any.required': 'Product ID is required for each order item',
          }),
        quantity: Joi.number()
          .integer()
          .min(1)
          .required()
          .messages({
            'number.min': 'Quantity must be at least 1',
            'any.required': 'Quantity is required for each order item',
          }),
      })
    )
    .min(1)
    .required()
    .messages({
      'array.min': 'Order must contain at least one item',
      'any.required': 'Order items are required',
    }),

  shippingAddress: Joi.object({
    fullName: Joi.string()
      .trim()
      .min(2)
      .max(100)
      .required()
      .messages({
        'string.min': 'Full name must be at least 2 characters',
        'string.max': 'Full name cannot exceed 100 characters',
        'any.required': 'Full name is required',
      }),
    phone: Joi.string()
      .trim()
      .pattern(/^[\d\s\+\-\(\)]+$/)
      .min(10)
      .max(20)
      .required()
      .messages({
        'string.pattern.base': 'Please provide a valid phone number',
        'string.min': 'Phone number must be at least 10 digits',
        'string.max': 'Phone number cannot exceed 20 characters',
        'any.required': 'Phone number is required',
      }),
    email: Joi.string()
      .trim()
      .email()
      .lowercase()
      .optional()
      .messages({
        'string.email': 'Please provide a valid email address',
      }),
    address: Joi.string()
      .trim()
      .min(10)
      .max(200)
      .required()
      .messages({
        'string.min': 'Address must be at least 10 characters',
        'string.max': 'Address cannot exceed 200 characters',
        'any.required': 'Address is required',
      }),
    city: Joi.string()
      .trim()
      .min(2)
      .max(50)
      .required()
      .messages({
        'string.min': 'City must be at least 2 characters',
        'string.max': 'City cannot exceed 50 characters',
        'any.required': 'City is required',
      }),
    state: Joi.string()
      .trim()
      .max(50)
      .optional()
      .allow('')
      .messages({
        'string.max': 'State cannot exceed 50 characters',
      }),
    postalCode: Joi.string()
      .trim()
      .max(20)
      .optional()
      .allow('')
      .messages({
        'string.max': 'Postal code cannot exceed 20 characters',
      }),
    country: Joi.string()
      .trim()
      .max(50)
      .default('Pakistan')
      .messages({
        'string.max': 'Country cannot exceed 50 characters',
      }),
  }).required().messages({
    'any.required': 'Shipping address is required',
  }),

  paymentMethod: Joi.string()
    .valid('COD')
    .default('COD')
    .messages({
      'any.only': 'Payment method must be COD (Cash on Delivery)',
    }),

  customerNotes: Joi.string()
    .trim()
    .max(500)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Customer notes cannot exceed 500 characters',
    }),
});

// Middleware to validate order placement
const validatePlaceOrder = (req, res, next) => {
  const { error, value } = placeOrderSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message,
    }));

    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors,
    });
  }

  // Replace request body with validated and sanitized data
  req.body = value;
  next();
};

module.exports = {
  validatePlaceOrder,
};


