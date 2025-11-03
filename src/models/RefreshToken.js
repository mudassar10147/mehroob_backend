const mongoose = require('mongoose');

const refreshTokenSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
    unique: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expireAfterSeconds: 0 }, // TTL index
  },
  isRevoked: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  lastUsedAt: {
    type: Date,
    default: Date.now,
  },
  userAgent: {
    type: String,
    default: null,
  },
  ipAddress: {
    type: String,
    default: null,
  },
}, {
  timestamps: true,
});

// Index for better query performance
// Note: token index is automatically created by unique: true
refreshTokenSchema.index({ userId: 1 });
refreshTokenSchema.index({ isRevoked: 1 });

// Static method to create refresh token
refreshTokenSchema.statics.createToken = async function(userId, token, expiresAt, userAgent = null, ipAddress = null) {
  const refreshToken = new this({
    token,
    userId,
    expiresAt,
    userAgent,
    ipAddress,
  });
  
  return await refreshToken.save();
};

// Static method to find valid token
refreshTokenSchema.statics.findValidToken = function(token) {
  return this.findOne({
    token,
    isRevoked: false,
    expiresAt: { $gt: new Date() },
  }).populate('userId', 'name email role');
};

// Static method to revoke token
refreshTokenSchema.methods.revoke = function() {
  this.isRevoked = true;
  return this.save();
};

// Static method to revoke all user tokens
refreshTokenSchema.statics.revokeAllUserTokens = function(userId) {
  return this.updateMany(
    { userId, isRevoked: false },
    { isRevoked: true }
  );
};

// Static method to cleanup expired tokens
refreshTokenSchema.statics.cleanupExpiredTokens = function() {
  return this.deleteMany({
    $or: [
      { expiresAt: { $lt: new Date() } },
      { isRevoked: true, updatedAt: { $lt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }, // Delete revoked tokens older than 7 days
    ],
  });
};

module.exports = mongoose.model('RefreshToken', refreshTokenSchema);
