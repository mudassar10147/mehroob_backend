const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const config = require('../config');
const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const logger = require('../config/logger');

class AuthService {
  // Generate JWT token
  generateToken(payload) {
    return jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expire,
    });
  }

  // Generate refresh token
  generateRefreshToken() {
    return crypto.randomBytes(40).toString('hex');
  }

  // Generate access and refresh tokens
  async generateTokens(user) {
    const payload = {
      id: user._id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.generateToken(payload);
    const refreshToken = this.generateRefreshToken();
    
    // Calculate expiration date (30 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    // Save refresh token to database
    await RefreshToken.createToken(
      user._id,
      refreshToken,
      expiresAt
    );

    return {
      accessToken,
      refreshToken,
      expiresIn: config.jwt.expire,
    };
  }

  // Register new user
  async register(userData) {
    try {
      // Check if user already exists
      const existingUser = await User.findByEmail(userData.email);
      if (existingUser) {
        throw new Error('User already exists with this email');
      }

      // Create new user
      const user = new User(userData);
      await user.save();

      // Generate tokens
      const tokens = await this.generateTokens(user);

      // Update last login
      await user.updateLastLogin();

      logger.info(`New user registered: ${user.email}`);

      return {
        user: user.profile,
        ...tokens,
      };
    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  // Login user
  async login(email, password) {
    try {
      // Find user and include password for comparison
      const user = await User.findByEmail(email).select('+password');
      
      if (!user) {
        throw new Error('Invalid credentials');
      }

      if (!user.isActive) {
        throw new Error('Account is deactivated');
      }

      // Check password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        throw new Error('Invalid credentials');
      }

      // Generate tokens
      const tokens = await this.generateTokens(user);

      // Update last login
      await user.updateLastLogin();

      logger.info(`User logged in: ${user.email}`);

      return {
        user: user.profile,
        ...tokens,
      };
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  // Refresh access token
  async refreshAccessToken(refreshToken) {
    try {
      // Find valid refresh token
      const tokenDoc = await RefreshToken.findValidToken(refreshToken);
      
      if (!tokenDoc) {
        throw new Error('Invalid refresh token');
      }

      // Update last used timestamp
      tokenDoc.lastUsedAt = new Date();
      await tokenDoc.save();

      // Generate new access token
      const payload = {
        id: tokenDoc.userId._id,
        email: tokenDoc.userId.email,
        role: tokenDoc.userId.role,
      };

      const accessToken = this.generateToken(payload);

      logger.info(`Access token refreshed for user: ${tokenDoc.userId.email}`);

      return {
        accessToken,
        expiresIn: config.jwt.expire,
      };
    } catch (error) {
      logger.error('Token refresh error:', error);
      throw error;
    }
  }

  // Logout user
  async logout(refreshToken) {
    try {
      if (refreshToken) {
        // Revoke specific refresh token
        const tokenDoc = await RefreshToken.findOne({ token: refreshToken });
        if (tokenDoc) {
          await tokenDoc.revoke();
        }
      }

      logger.info('User logged out');
      return { message: 'Logged out successfully' };
    } catch (error) {
      logger.error('Logout error:', error);
      throw error;
    }
  }

  // Logout from all devices
  async logoutAllDevices(userId) {
    try {
      await RefreshToken.revokeAllUserTokens(userId);
      
      logger.info(`User logged out from all devices: ${userId}`);
      return { message: 'Logged out from all devices successfully' };
    } catch (error) {
      logger.error('Logout all devices error:', error);
      throw error;
    }
  }

  // Verify email
  async verifyEmail(token) {
    try {
      const user = await User.findOne({
        emailVerificationToken: token,
        isEmailVerified: false,
      });

      if (!user) {
        throw new Error('Invalid or expired verification token');
      }

      user.isEmailVerified = true;
      user.emailVerificationToken = undefined;
      await user.save();

      logger.info(`Email verified for user: ${user.email}`);

      return { message: 'Email verified successfully' };
    } catch (error) {
      logger.error('Email verification error:', error);
      throw error;
    }
  }

  // Forgot password
  async forgotPassword(email) {
    try {
      const user = await User.findByEmail(email);
      
      if (!user) {
        // Don't reveal if user exists or not
        return { message: 'If an account with that email exists, a password reset link has been sent' };
      }

      // Generate reset token
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetExpires = new Date();
      resetExpires.setHours(resetExpires.getHours() + 1); // 1 hour

      user.passwordResetToken = resetToken;
      user.passwordResetExpires = resetExpires;
      await user.save();

      // TODO: Send email with reset link
      logger.info(`Password reset token generated for user: ${user.email}`);

      return { message: 'If an account with that email exists, a password reset link has been sent' };
    } catch (error) {
      logger.error('Forgot password error:', error);
      throw error;
    }
  }

  // Reset password
  async resetPassword(token, newPassword) {
    try {
      const user = await User.findOne({
        passwordResetToken: token,
        passwordResetExpires: { $gt: new Date() },
      });

      if (!user) {
        throw new Error('Invalid or expired reset token');
      }

      user.password = newPassword;
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save();

      // Revoke all refresh tokens for security
      await RefreshToken.revokeAllUserTokens(user._id);

      logger.info(`Password reset for user: ${user.email}`);

      return { message: 'Password reset successfully' };
    } catch (error) {
      logger.error('Password reset error:', error);
      throw error;
    }
  }
}

module.exports = new AuthService();
