const NewsletterSubscription = require('../models/NewsletterSubscription');
const logger = require('../config/logger');

class NewsletterController {
  // Subscribe to newsletter
  async subscribe(req, res, next) {
    try {
      const { email, firstName, lastName, preferences = {} } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('User-Agent');
      const referrer = req.get('Referer');

      // Check if email already exists
      const existingSubscription = await NewsletterSubscription.findOne({ email: email.toLowerCase() });
      
      if (existingSubscription) {
        if (existingSubscription.status === 'subscribed') {
          return res.status(400).json({
            success: false,
            message: 'Email is already subscribed to our newsletter',
          });
        } else if (existingSubscription.status === 'unsubscribed') {
          // Allow resubscription
          existingSubscription.status = 'pending';
          existingSubscription.isActive = true;
          existingSubscription.firstName = firstName;
          existingSubscription.lastName = lastName;
          existingSubscription.preferences = { ...existingSubscription.preferences, ...preferences };
          existingSubscription.ipAddress = ipAddress;
          existingSubscription.userAgent = userAgent;
          existingSubscription.referrer = referrer;
          existingSubscription.subscribedAt = new Date();
          await existingSubscription.save();

          logger.info(`Newsletter resubscription: ${email}`);

          return res.status(200).json({
            success: true,
            message: 'Successfully resubscribed to our newsletter. Please check your email to verify your subscription.',
            data: { subscription: existingSubscription },
          });
        } else {
          // Pending or other status
          return res.status(400).json({
            success: false,
            message: 'Email subscription is already pending. Please check your email to verify your subscription.',
          });
        }
      }

      // Create new subscription
      const subscription = new NewsletterSubscription({
        email: email.toLowerCase(),
        firstName,
        lastName,
        preferences: {
          frequency: preferences.frequency || 'weekly',
          categories: preferences.categories || ['startup-updates'],
          notifications: {
            newPosts: preferences.notifications?.newPosts !== false,
            weeklyDigest: preferences.notifications?.weeklyDigest !== false,
            productUpdates: preferences.notifications?.productUpdates !== false,
            companyNews: preferences.notifications?.companyNews !== false,
          },
        },
        subscriptionSource: req.body.source || 'website',
        ipAddress,
        userAgent,
        referrer,
        tags: req.body.tags || [],
      });

      await subscription.save();

      logger.info(`New newsletter subscription: ${email}`);

      res.status(201).json({
        success: true,
        message: 'Successfully subscribed to our newsletter. Please check your email to verify your subscription.',
        data: { subscription },
      });
    } catch (error) {
      logger.error('Newsletter subscription error:', error);
      next(error);
    }
  }

  // Verify email subscription
  async verifySubscription(req, res, next) {
    try {
      const { token } = req.params;

      const subscription = await NewsletterSubscription.findOne({
        verificationToken: token,
        verificationExpires: { $gt: new Date() },
      });

      if (!subscription) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired verification token',
        });
      }

      await subscription.verifySubscription();

      logger.info(`Newsletter subscription verified: ${subscription.email}`);

      res.status(200).json({
        success: true,
        message: 'Email successfully verified! You are now subscribed to our newsletter.',
        data: { subscription },
      });
    } catch (error) {
      logger.error('Newsletter verification error:', error);
      next(error);
    }
  }

  // Unsubscribe from newsletter
  async unsubscribe(req, res, next) {
    try {
      const { token } = req.params;

      const subscription = await NewsletterSubscription.findOne({
        unsubscribeToken: token,
      });

      if (!subscription) {
        return res.status(404).json({
          success: false,
          message: 'Invalid unsubscribe link',
        });
      }

      await subscription.unsubscribe();

      logger.info(`Newsletter unsubscription: ${subscription.email}`);

      res.status(200).json({
        success: true,
        message: 'Successfully unsubscribed from our newsletter. We\'re sorry to see you go!',
      });
    } catch (error) {
      logger.error('Newsletter unsubscription error:', error);
      next(error);
    }
  }

  // Get subscription status
  async getSubscriptionStatus(req, res, next) {
    try {
      const { email } = req.params;

      const subscription = await NewsletterSubscription.findOne({
        email: email.toLowerCase(),
      }).select('-verificationToken -unsubscribeToken');

      if (!subscription) {
        return res.status(404).json({
          success: false,
          message: 'Email not found in our subscription list',
        });
      }

      res.status(200).json({
        success: true,
        data: { subscription },
      });
    } catch (error) {
      logger.error('Get subscription status error:', error);
      next(error);
    }
  }

  // Update subscription preferences
  async updatePreferences(req, res, next) {
    try {
      const { email } = req.params;
      const { preferences } = req.body;

      const subscription = await NewsletterSubscription.findOne({
        email: email.toLowerCase(),
        status: 'subscribed',
      });

      if (!subscription) {
        return res.status(404).json({
          success: false,
          message: 'Active subscription not found',
        });
      }

      // Update preferences
      subscription.preferences = {
        ...subscription.preferences,
        ...preferences,
      };

      await subscription.save();

      logger.info(`Newsletter preferences updated: ${email}`);

      res.status(200).json({
        success: true,
        message: 'Subscription preferences updated successfully',
        data: { subscription },
      });
    } catch (error) {
      logger.error('Update preferences error:', error);
      next(error);
    }
  }

  // Get all subscriptions (admin only)
  async getAllSubscriptions(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const {
        status,
        isVerified,
        frequency,
        category,
        search,
        sortBy = 'subscribedAt',
        sortOrder = 'desc',
      } = req.query;

      // Build query
      const query = {};

      if (status) {
        query.status = status;
      }

      if (isVerified !== undefined) {
        query.isVerified = isVerified === 'true';
      }

      if (frequency) {
        query['preferences.frequency'] = frequency;
      }

      if (category) {
        query['preferences.categories'] = category;
      }

      if (search) {
        query.$or = [
          { email: { $regex: search, $options: 'i' } },
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
        ];
      }

      // Sort options
      const sortOptions = {};
      sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

      // Get subscriptions with pagination
      const subscriptions = await NewsletterSubscription.find(query)
        .select('-verificationToken -unsubscribeToken')
        .sort(sortOptions)
        .skip(skip)
        .limit(limit);

      // Get total count for pagination
      const total = await NewsletterSubscription.countDocuments(query);

      res.status(200).json({
        success: true,
        data: {
          subscriptions,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit,
          },
        },
      });
    } catch (error) {
      logger.error('Get all subscriptions error:', error);
      next(error);
    }
  }

  // Get subscription statistics (admin only)
  async getSubscriptionStats(req, res, next) {
    try {
      const stats = await NewsletterSubscription.getSubscriptionStats();
      const trends = await NewsletterSubscription.getSubscriptionTrends(30);
      
      // Get category preferences
      const categoryStats = await NewsletterSubscription.aggregate([
        { $match: { status: 'subscribed', isActive: true } },
        { $unwind: '$preferences.categories' },
        { $group: { _id: '$preferences.categories', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]);

      // Get frequency preferences
      const frequencyStats = await NewsletterSubscription.aggregate([
        { $match: { status: 'subscribed', isActive: true } },
        { $group: { _id: '$preferences.frequency', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]);

      res.status(200).json({
        success: true,
        data: {
          ...stats[0],
          trends,
          categoryStats,
          frequencyStats,
        },
      });
    } catch (error) {
      logger.error('Get subscription stats error:', error);
      next(error);
    }
  }

  // Export subscribers (admin only)
  async exportSubscribers(req, res, next) {
    try {
      const { format = 'json', status = 'subscribed' } = req.query;

      const subscriptions = await NewsletterSubscription.find({
        status,
        isActive: true,
      }).select('email firstName lastName subscribedAt preferences.frequency preferences.categories');

      if (format === 'csv') {
        // Convert to CSV format
        const csvHeader = 'Email,First Name,Last Name,Subscribed At,Frequency,Categories\n';
        const csvData = subscriptions.map(sub => {
          const categories = sub.preferences.categories.join(';');
          return `"${sub.email}","${sub.firstName || ''}","${sub.lastName || ''}","${sub.subscribedAt.toISOString()}","${sub.preferences.frequency}","${categories}"`;
        }).join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=newsletter-subscribers.csv');
        res.send(csvHeader + csvData);
      } else {
        res.status(200).json({
          success: true,
          data: { subscriptions },
        });
      }
    } catch (error) {
      logger.error('Export subscribers error:', error);
      next(error);
    }
  }

  // Delete subscription (admin only)
  async deleteSubscription(req, res, next) {
    try {
      const { id } = req.params;

      const subscription = await NewsletterSubscription.findByIdAndDelete(id);

      if (!subscription) {
        return res.status(404).json({
          success: false,
          message: 'Subscription not found',
        });
      }

      logger.info(`Newsletter subscription deleted: ${subscription.email}`);

      res.status(200).json({
        success: true,
        message: 'Subscription deleted successfully',
      });
    } catch (error) {
      logger.error('Delete subscription error:', error);
      next(error);
    }
  }

  // Resend verification email
  async resendVerification(req, res, next) {
    try {
      const { email } = req.body;

      const subscription = await NewsletterSubscription.findOne({
        email: email.toLowerCase(),
        status: 'pending',
      });

      if (!subscription) {
        return res.status(404).json({
          success: false,
          message: 'Pending subscription not found',
        });
      }

      // Generate new verification token
      subscription.verificationToken = require('crypto').randomBytes(32).toString('hex');
      subscription.verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
      await subscription.save();

      // TODO: Send verification email
      logger.info(`Verification email resent: ${email}`);

      res.status(200).json({
        success: true,
        message: 'Verification email sent successfully',
      });
    } catch (error) {
      logger.error('Resend verification error:', error);
      next(error);
    }
  }

  // Bulk operations (admin only)
  async bulkUpdate(req, res, next) {
    try {
      const { action, subscriptionIds, data } = req.body;

      let result;
      switch (action) {
        case 'unsubscribe':
          result = await NewsletterSubscription.updateMany(
            { _id: { $in: subscriptionIds } },
            { 
              status: 'unsubscribed',
              isActive: false,
              unsubscribedAt: new Date()
            }
          );
          break;
        case 'resubscribe':
          result = await NewsletterSubscription.updateMany(
            { _id: { $in: subscriptionIds } },
            { 
              status: 'subscribed',
              isActive: true,
              unsubscribedAt: null
            }
          );
          break;
        case 'updatePreferences':
          result = await NewsletterSubscription.updateMany(
            { _id: { $in: subscriptionIds } },
            { $set: { 'preferences': data.preferences } }
          );
          break;
        default:
          return res.status(400).json({
            success: false,
            message: 'Invalid bulk action',
          });
      }

      logger.info(`Bulk operation ${action} completed: ${result.modifiedCount} subscriptions updated`);

      res.status(200).json({
        success: true,
        message: `Bulk operation completed successfully. ${result.modifiedCount} subscriptions updated.`,
        data: { modifiedCount: result.modifiedCount },
      });
    } catch (error) {
      logger.error('Bulk update error:', error);
      next(error);
    }
  }
}

module.exports = new NewsletterController();
