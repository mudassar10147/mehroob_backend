// Standardized response utility functions
class ResponseHelper {
  // Success response
  static success(res, message, data = null, statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      ...(data && { data }),
    });
  }

  // Error response
  static error(res, message, statusCode = 400, errors = null) {
    return res.status(statusCode).json({
      success: false,
      message,
      ...(errors && { errors }),
    });
  }

  // Created response
  static created(res, message, data = null) {
    return this.success(res, message, data, 201);
  }

  // Not found response
  static notFound(res, message = 'Resource not found') {
    return this.error(res, message, 404);
  }

  // Unauthorized response
  static unauthorized(res, message = 'Unauthorized') {
    return this.error(res, message, 401);
  }

  // Forbidden response
  static forbidden(res, message = 'Forbidden') {
    return this.error(res, message, 403);
  }

  // Validation error response
  static validationError(res, message = 'Validation failed', errors = null) {
    return this.error(res, message, 400, errors);
  }

  // Server error response
  static serverError(res, message = 'Internal server error') {
    return this.error(res, message, 500);
  }
}

module.exports = ResponseHelper;
