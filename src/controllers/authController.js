const authService = require('../services/authService');
const logger = require('../config/logger');

class AuthController {
  // Register user
  async register(req, res, next) {
    try {
      const result = await authService.register(req.body);
      
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: result,
      });
    } catch (error) {
      logger.error('Registration controller error:', error);
      next(error);
    }
  }

  // Login user
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      
      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result,
      });
    } catch (error) {
      logger.error('Login controller error:', error);
      next(error);
    }
  }

  // Refresh access token
  async refreshToken(req, res, next) {
    try {
      const { refreshToken } = req.body;
      const result = await authService.refreshAccessToken(refreshToken);
      
      res.status(200).json({
        success: true,
        message: 'Token refreshed successfully',
        data: result,
      });
    } catch (error) {
      logger.error('Token refresh controller error:', error);
      next(error);
    }
  }

  // Logout user
  async logout(req, res, next) {
    try {
      const { refreshToken } = req.body;
      const result = await authService.logout(refreshToken);
      
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      logger.error('Logout controller error:', error);
      next(error);
    }
  }

  // Logout from all devices
  async logoutAll(req, res, next) {
    try {
      const result = await authService.logoutAllDevices(req.user.id);
      
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      logger.error('Logout all controller error:', error);
      next(error);
    }
  }

  // Verify email
  async verifyEmail(req, res, next) {
    try {
      const { token } = req.params;
      const result = await authService.verifyEmail(token);
      
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      logger.error('Email verification controller error:', error);
      next(error);
    }
  }

  // Forgot password
  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      const result = await authService.forgotPassword(email);
      
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      logger.error('Forgot password controller error:', error);
      next(error);
    }
  }

  // Reset password
  async resetPassword(req, res, next) {
    try {
      const { token } = req.params;
      const { password } = req.body;
      const result = await authService.resetPassword(token, password);
      
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      logger.error('Password reset controller error:', error);
      next(error);
    }
  }

  // Get current user profile
  async getProfile(req, res, next) {
    try {
      res.status(200).json({
        success: true,
        data: {
          user: req.user,
        },
      });
    } catch (error) {
      logger.error('Get profile controller error:', error);
      next(error);
    }
  }
}

module.exports = new AuthController();
