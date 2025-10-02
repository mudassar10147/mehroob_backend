const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const authService = require('../services/authService');
const logger = require('../config/logger');

class AdminController {
  // Admin login
  async adminLogin(req, res, next) {
    try {
      const { email, password } = req.body;
      
      // Find admin user
      const admin = await User.findByEmail(email).select('+password');
      
      if (!admin) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials',
        });
      }

      // Check if user is admin
      if (admin.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Admin privileges required.',
        });
      }

      // Check if admin is active
      if (!admin.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Admin account is deactivated',
        });
      }

      // Check password
      const isPasswordValid = await admin.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials',
        });
      }

      // Generate tokens
      const tokens = await authService.generateTokens(admin);

      // Update last login
      await admin.updateLastLogin();

      logger.info(`Admin logged in: ${admin.email}`);

      res.status(200).json({
        success: true,
        message: 'Admin login successful',
        data: {
          admin: admin.profile,
          ...tokens,
        },
      });
    } catch (error) {
      logger.error('Admin login controller error:', error);
      next(error);
    }
  }

  // Get admin profile
  async getAdminProfile(req, res, next) {
    try {
      res.status(200).json({
        success: true,
        data: {
          admin: req.admin,
        },
      });
    } catch (error) {
      logger.error('Get admin profile controller error:', error);
      next(error);
    }
  }

  // Get dashboard statistics
  async getDashboardStats(req, res, next) {
    try {
      const totalUsers = await User.countDocuments();
      const activeUsers = await User.countDocuments({ isActive: true });
      const adminUsers = await User.countDocuments({ role: 'admin' });
      const verifiedUsers = await User.countDocuments({ isEmailVerified: true });
      
      // Get recent users (last 7 days)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const recentUsers = await User.countDocuments({
        createdAt: { $gte: sevenDaysAgo }
      });

      // Get users by role
      const usersByRole = await User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]);

      // Get users by verification status
      const usersByVerification = await User.aggregate([
        { $group: { _id: '$isEmailVerified', count: { $sum: 1 } } }
      ]);

      res.status(200).json({
        success: true,
        data: {
          totalUsers,
          activeUsers,
          inactiveUsers: totalUsers - activeUsers,
          adminUsers,
          regularUsers: totalUsers - adminUsers,
          verifiedUsers,
          unverifiedUsers: totalUsers - verifiedUsers,
          recentUsers,
          usersByRole,
          usersByVerification,
        },
      });
    } catch (error) {
      logger.error('Get dashboard stats controller error:', error);
      next(error);
    }
  }

  // Get all users with advanced filtering
  async getAllUsers(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const search = req.query.search || '';
      const role = req.query.role || '';
      const isActive = req.query.isActive;
      const isVerified = req.query.isVerified;
      const sortBy = req.query.sortBy || 'createdAt';
      const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

      // Build query
      const query = {};
      
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ];
      }
      
      if (role) {
        query.role = role;
      }
      
      if (isActive !== undefined) {
        query.isActive = isActive === 'true';
      }
      
      if (isVerified !== undefined) {
        query.isEmailVerified = isVerified === 'true';
      }

      // Get users with pagination
      const users = await User.find(query)
        .select('-password')
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit);

      // Get total count for pagination
      const total = await User.countDocuments(query);

      res.status(200).json({
        success: true,
        data: {
          users,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit,
          },
        },
      });
    } catch (error) {
      logger.error('Get all users controller error:', error);
      next(error);
    }
  }

  // Create new admin user
  async createAdmin(req, res, next) {
    try {
      const { name, email, password } = req.body;

      // Check if user already exists
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User already exists with this email',
        });
      }

      // Create admin user
      const adminData = {
        name,
        email,
        password,
        role: 'admin',
        isEmailVerified: true,
        isActive: true,
      };

      const admin = new User(adminData);
      await admin.save();

      logger.info(`New admin created: ${admin.email}`);

      res.status(201).json({
        success: true,
        message: 'Admin user created successfully',
        data: {
          admin: admin.profile,
        },
      });
    } catch (error) {
      logger.error('Create admin controller error:', error);
      next(error);
    }
  }

  // Update user status
  async updateUserStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { isActive } = req.body;

      const user = await User.findByIdAndUpdate(
        id,
        { isActive },
        { new: true }
      ).select('-password');

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      logger.info(`User status updated: ${user.email} - Active: ${isActive}`);

      res.status(200).json({
        success: true,
        message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
        data: { user },
      });
    } catch (error) {
      logger.error('Update user status controller error:', error);
      next(error);
    }
  }

  // Delete user
  async deleteUser(req, res, next) {
    try {
      const { id } = req.params;

      // Prevent admin from deleting themselves
      if (id === req.admin.id) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete your own account',
        });
      }

      const user = await User.findByIdAndDelete(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      // Revoke all refresh tokens for the deleted user
      await RefreshToken.revokeAllUserTokens(id);

      logger.info(`User deleted: ${user.email}`);

      res.status(200).json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error) {
      logger.error('Delete user controller error:', error);
      next(error);
    }
  }

  // Get user details
  async getUserDetails(req, res, next) {
    try {
      const { id } = req.params;
      const user = await User.findById(id).select('-password');

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      res.status(200).json({
        success: true,
        data: { user },
      });
    } catch (error) {
      logger.error('Get user details controller error:', error);
      next(error);
    }
  }

  // Admin logout from all devices
  async adminLogoutAll(req, res, next) {
    try {
      await RefreshToken.revokeAllUserTokens(req.admin.id);
      
      logger.info(`Admin logged out from all devices: ${req.admin.email}`);
      
      res.status(200).json({
        success: true,
        message: 'Logged out from all devices successfully',
      });
    } catch (error) {
      logger.error('Admin logout all controller error:', error);
      next(error);
    }
  }
}

module.exports = new AdminController();
