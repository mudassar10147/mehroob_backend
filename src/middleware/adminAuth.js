const jwt = require('jsonwebtoken');
const config = require('../config');
const logger = require('../config/logger');

const adminAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token, authorization denied',
      });
    }

    const decoded = jwt.verify(token, config.jwt.secret);
    
    // Check if user is admin
    if (decoded.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.',
      });
    }

    req.admin = decoded;
    next();
  } catch (error) {
    logger.error('Admin auth middleware error:', error);
    res.status(401).json({
      success: false,
      message: 'Token is not valid',
    });
  }
};

// Middleware to check if admin is active
const checkAdminStatus = async (req, res, next) => {
  try {
    const User = require('../models/User');
    const admin = await User.findById(req.admin.id);
    
    if (!admin || !admin.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Admin account is deactivated',
      });
    }

    req.adminUser = admin;
    next();
  } catch (error) {
    logger.error('Admin status check error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying admin status',
    });
  }
};

module.exports = {
  adminAuth,
  checkAdminStatus,
};
