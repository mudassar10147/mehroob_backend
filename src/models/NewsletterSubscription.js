const mongoose = require('mongoose');

const newsletterSubscriptionSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email'],
  },
  firstName: {
    type: String,
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters'],
  },
  lastName: {
    type: String,
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters'],
  },
  status: {
    type: String,
    enum: ['pending', 'subscribed', 'unsubscribed', 'bounced', 'complained'],
    default: 'pending',
  },
  subscriptionSource: {
    type: String,
    enum: ['website', 'landing-page', 'social-media', 'referral', 'manual', 'api'],
    default: 'website',
  },
  preferences: {
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      default: 'weekly',
    },
    categories: [{
      type: String,
      enum: [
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
      ],
    }],
    notifications: {
      newPosts: {
        type: Boolean,
        default: true,
      },
      weeklyDigest: {
        type: Boolean,
        default: true,
      },
      productUpdates: {
        type: Boolean,
        default: true,
      },
      companyNews: {
        type: Boolean,
        default: true,
      },
    },
  },
  verificationToken: {
    type: String,
    select: false,
  },
  verificationExpires: {
    type: Date,
    select: false,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  verifiedAt: {
    type: Date,
    default: null,
  },
  unsubscribeToken: {
    type: String,
    unique: true,
    select: false,
  },
  lastEmailSent: {
    type: Date,
    default: null,
  },
  emailCount: {
    type: Number,
    default: 0,
  },
  bounceCount: {
    type: Number,
    default: 0,
  },
  complaintCount: {
    type: Number,
    default: 0,
  },
  ipAddress: {
    type: String,
    default: null,
  },
  userAgent: {
    type: String,
    default: null,
  },
  referrer: {
    type: String,
    default: null,
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
  }],
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters'],
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  subscribedAt: {
    type: Date,
    default: Date.now,
  },
  unsubscribedAt: {
    type: Date,
    default: null,
  },
  lastActivityAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Indexes for better query performance
newsletterSubscriptionSchema.index({ email: 1 });
newsletterSubscriptionSchema.index({ status: 1 });
newsletterSubscriptionSchema.index({ isVerified: 1 });
newsletterSubscriptionSchema.index({ isActive: 1 });
newsletterSubscriptionSchema.index({ subscribedAt: -1 });
newsletterSubscriptionSchema.index({ 'preferences.frequency': 1 });
newsletterSubscriptionSchema.index({ 'preferences.categories': 1 });
newsletterSubscriptionSchema.index({ verificationToken: 1 });
newsletterSubscriptionSchema.index({ unsubscribeToken: 1 });

// Virtual for full name
newsletterSubscriptionSchema.virtual('fullName').get(function() {
  if (this.firstName && this.lastName) {
    return `${this.firstName} ${this.lastName}`;
  }
  return this.firstName || this.lastName || '';
});

// Virtual for subscription age in days
newsletterSubscriptionSchema.virtual('subscriptionAge').get(function() {
  const now = new Date();
  const subscribed = this.subscribedAt;
  const diffTime = Math.abs(now - subscribed);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for engagement score
newsletterSubscriptionSchema.virtual('engagementScore').get(function() {
  let score = 0;
  
  // Base score for being subscribed
  if (this.status === 'subscribed') score += 10;
  
  // Bonus for being verified
  if (this.isVerified) score += 5;
  
  // Bonus for email activity
  if (this.emailCount > 0) score += Math.min(this.emailCount * 0.5, 20);
  
  // Penalty for bounces and complaints
  score -= this.bounceCount * 2;
  score -= this.complaintCount * 5;
  
  // Bonus for recent activity
  const daysSinceLastActivity = (new Date() - this.lastActivityAt) / (1000 * 60 * 60 * 24);
  if (daysSinceLastActivity < 7) score += 5;
  else if (daysSinceLastActivity < 30) score += 2;
  
  return Math.max(0, Math.min(100, score));
});

// Pre-save middleware
newsletterSubscriptionSchema.pre('save', function(next) {
  // Generate verification token if not exists
  if (!this.verificationToken && this.status === 'pending') {
    this.verificationToken = require('crypto').randomBytes(32).toString('hex');
    this.verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  }
  
  // Generate unsubscribe token if not exists
  if (!this.unsubscribeToken) {
    this.unsubscribeToken = require('crypto').randomBytes(32).toString('hex');
  }
  
  // Update last activity
  this.lastActivityAt = new Date();
  
  next();
});

// Static method to find active subscribers
newsletterSubscriptionSchema.statics.findActiveSubscribers = function() {
  return this.find({
    status: 'subscribed',
    isActive: true,
    isVerified: true,
  });
};

// Static method to find subscribers by category preference
newsletterSubscriptionSchema.statics.findByCategoryPreference = function(category) {
  return this.find({
    status: 'subscribed',
    isActive: true,
    isVerified: true,
    'preferences.categories': category,
  });
};

// Static method to find subscribers by frequency preference
newsletterSubscriptionSchema.statics.findByFrequencyPreference = function(frequency) {
  return this.find({
    status: 'subscribed',
    isActive: true,
    isVerified: true,
    'preferences.frequency': frequency,
  });
};

// Static method to get subscription statistics
newsletterSubscriptionSchema.statics.getSubscriptionStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: null,
        totalSubscriptions: { $sum: 1 },
        activeSubscriptions: {
          $sum: { $cond: [{ $eq: ['$status', 'subscribed'] }, 1, 0] }
        },
        pendingSubscriptions: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
        },
        unsubscribedCount: {
          $sum: { $cond: [{ $eq: ['$status', 'unsubscribed'] }, 1, 0] }
        },
        verifiedSubscriptions: {
          $sum: { $cond: [{ $eq: ['$isVerified', true] }, 1, 0] }
        },
        totalEmailsSent: { $sum: '$emailCount' },
        totalBounces: { $sum: '$bounceCount' },
        totalComplaints: { $sum: '$complaintCount' },
      }
    }
  ]);
};

// Static method to get subscription trends
newsletterSubscriptionSchema.statics.getSubscriptionTrends = function(days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.aggregate([
    {
      $match: {
        subscribedAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$subscribedAt' },
          month: { $month: '$subscribedAt' },
          day: { $dayOfMonth: '$subscribedAt' }
        },
        count: { $sum: 1 },
        verified: {
          $sum: { $cond: [{ $eq: ['$isVerified', true] }, 1, 0] }
        }
      }
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
    }
  ]);
};

// Instance method to verify subscription
newsletterSubscriptionSchema.methods.verifySubscription = function() {
  this.status = 'subscribed';
  this.isVerified = true;
  this.verifiedAt = new Date();
  this.verificationToken = undefined;
  this.verificationExpires = undefined;
  return this.save();
};

// Instance method to unsubscribe
newsletterSubscriptionSchema.methods.unsubscribe = function() {
  this.status = 'unsubscribed';
  this.isActive = false;
  this.unsubscribedAt = new Date();
  return this.save();
};

// Instance method to resubscribe
newsletterSubscriptionSchema.methods.resubscribe = function() {
  this.status = 'subscribed';
  this.isActive = true;
  this.unsubscribedAt = null;
  return this.save();
};

// Instance method to update email activity
newsletterSubscriptionSchema.methods.updateEmailActivity = function() {
  this.emailCount += 1;
  this.lastEmailSent = new Date();
  return this.save({ validateBeforeSave: false });
};

// Instance method to record bounce
newsletterSubscriptionSchema.methods.recordBounce = function() {
  this.bounceCount += 1;
  if (this.bounceCount >= 3) {
    this.status = 'bounced';
    this.isActive = false;
  }
  return this.save({ validateBeforeSave: false });
};

// Instance method to record complaint
newsletterSubscriptionSchema.methods.recordComplaint = function() {
  this.complaintCount += 1;
  this.status = 'complained';
  this.isActive = false;
  return this.save({ validateBeforeSave: false });
};

module.exports = mongoose.model('NewsletterSubscription', newsletterSubscriptionSchema);
