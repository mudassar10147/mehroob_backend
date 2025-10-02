const NewsletterSubscription = require('../models/NewsletterSubscription');
const logger = require('../config/logger');

class NewsletterService {
  // Send verification email
  async sendVerificationEmail(subscription) {
    try {
      const verificationUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/newsletter/verify/${subscription.verificationToken}`;
      
      const emailData = {
        to: subscription.email,
        subject: 'Verify Your Newsletter Subscription',
        template: 'newsletter-verification',
        data: {
          firstName: subscription.firstName || 'there',
          verificationUrl,
          unsubscribeUrl: `${process.env.CLIENT_URL || 'http://localhost:3000'}/newsletter/unsubscribe/${subscription.unsubscribeToken}`,
        },
      };

      // TODO: Implement actual email sending logic here
      // For now, just log the email data
      logger.info('Verification email would be sent:', {
        to: emailData.to,
        subject: emailData.subject,
        verificationUrl,
      });

      return { success: true, message: 'Verification email sent successfully' };
    } catch (error) {
      logger.error('Send verification email error:', error);
      throw error;
    }
  }

  // Send welcome email
  async sendWelcomeEmail(subscription) {
    try {
      const emailData = {
        to: subscription.email,
        subject: 'Welcome to Our Newsletter!',
        template: 'newsletter-welcome',
        data: {
          firstName: subscription.firstName || 'there',
          preferences: subscription.preferences,
          unsubscribeUrl: `${process.env.CLIENT_URL || 'http://localhost:3000'}/newsletter/unsubscribe/${subscription.unsubscribeToken}`,
        },
      };

      // TODO: Implement actual email sending logic here
      logger.info('Welcome email would be sent:', {
        to: emailData.to,
        subject: emailData.subject,
      });

      return { success: true, message: 'Welcome email sent successfully' };
    } catch (error) {
      logger.error('Send welcome email error:', error);
      throw error;
    }
  }

  // Send newsletter to subscribers
  async sendNewsletter(newsletterData) {
    try {
      const {
        subject,
        content,
        categories = [],
        frequency = 'weekly',
        isTest = false,
      } = newsletterData;

      // Build query for target subscribers
      const query = {
        status: 'subscribed',
        isActive: true,
        isVerified: true,
      };

      // Filter by categories if specified
      if (categories.length > 0) {
        query['preferences.categories'] = { $in: categories };
      }

      // Filter by frequency if specified
      if (frequency) {
        query['preferences.frequency'] = frequency;
      }

      const subscribers = await NewsletterSubscription.find(query)
        .select('email firstName lastName preferences unsubscribeToken');

      if (isTest) {
        // For testing, limit to first 5 subscribers
        subscribers.splice(5);
      }

      logger.info(`Sending newsletter to ${subscribers.length} subscribers`);

      const results = {
        total: subscribers.length,
        sent: 0,
        failed: 0,
        errors: [],
      };

      // Send email to each subscriber
      for (const subscriber of subscribers) {
        try {
          const emailData = {
            to: subscriber.email,
            subject,
            template: 'newsletter-content',
            data: {
              firstName: subscriber.firstName || 'there',
              content,
              unsubscribeUrl: `${process.env.CLIENT_URL || 'http://localhost:3000'}/newsletter/unsubscribe/${subscriber.unsubscribeToken}`,
            },
          };

          // TODO: Implement actual email sending logic here
          logger.info(`Newsletter email would be sent to: ${subscriber.email}`);

          // Update subscriber's email activity
          await subscriber.updateEmailActivity();
          results.sent++;
        } catch (error) {
          logger.error(`Failed to send newsletter to ${subscriber.email}:`, error);
          results.failed++;
          results.errors.push({
            email: subscriber.email,
            error: error.message,
          });
        }
      }

      return results;
    } catch (error) {
      logger.error('Send newsletter error:', error);
      throw error;
    }
  }

  // Send weekly digest
  async sendWeeklyDigest() {
    try {
      const subscribers = await NewsletterSubscription.find({
        status: 'subscribed',
        isActive: true,
        isVerified: true,
        'preferences.weeklyDigest': true,
        'preferences.frequency': 'weekly',
      });

      // Get recent blog posts for the digest
      const Blog = require('../models/Blog');
      const recentPosts = await Blog.find({
        status: 'published',
        publishedAt: {
          $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
        },
      })
        .sort({ publishedAt: -1 })
        .limit(5)
        .select('title excerpt slug publishedAt category tags');

      const digestData = {
        subject: 'Weekly Digest - Latest Updates from Our Startup',
        posts: recentPosts,
        weekStart: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        weekEnd: new Date(),
      };

      const results = {
        total: subscribers.length,
        sent: 0,
        failed: 0,
        errors: [],
      };

      for (const subscriber of subscribers) {
        try {
          const emailData = {
            to: subscriber.email,
            subject: digestData.subject,
            template: 'newsletter-weekly-digest',
            data: {
              firstName: subscriber.firstName || 'there',
              posts: digestData.posts,
              weekStart: digestData.weekStart,
              weekEnd: digestData.weekEnd,
              unsubscribeUrl: `${process.env.CLIENT_URL || 'http://localhost:3000'}/newsletter/unsubscribe/${subscriber.unsubscribeToken}`,
            },
          };

          // TODO: Implement actual email sending logic here
          logger.info(`Weekly digest would be sent to: ${subscriber.email}`);

          await subscriber.updateEmailActivity();
          results.sent++;
        } catch (error) {
          logger.error(`Failed to send weekly digest to ${subscriber.email}:`, error);
          results.failed++;
          results.errors.push({
            email: subscriber.email,
            error: error.message,
          });
        }
      }

      return results;
    } catch (error) {
      logger.error('Send weekly digest error:', error);
      throw error;
    }
  }

  // Get subscriber analytics
  async getSubscriberAnalytics(timeframe = '30d') {
    try {
      let startDate;
      const endDate = new Date();

      switch (timeframe) {
        case '7d':
          startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
          break;
        case '30d':
          startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
          break;
        case '90d':
          startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
          break;
        default:
          startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      }

      const analytics = await NewsletterSubscription.aggregate([
        {
          $match: {
            subscribedAt: { $gte: startDate, $lte: endDate },
          },
        },
        {
          $group: {
            _id: null,
            totalSubscriptions: { $sum: 1 },
            verifiedSubscriptions: {
              $sum: { $cond: [{ $eq: ['$isVerified', true] }, 1, 0] }
            },
            activeSubscriptions: {
              $sum: { $cond: [{ $and: [{ $eq: ['$status', 'subscribed'] }, { $eq: ['$isActive', true] }] }, 1, 0] }
            },
            unsubscribedCount: {
              $sum: { $cond: [{ $eq: ['$status', 'unsubscribed'] }, 1, 0] }
            },
            bouncedCount: {
              $sum: { $cond: [{ $eq: ['$status', 'bounced'] }, 1, 0] }
            },
            complainedCount: {
              $sum: { $cond: [{ $eq: ['$status', 'complained'] }, 1, 0] }
            },
            totalEmailsSent: { $sum: '$emailCount' },
            avgEngagementScore: { $avg: '$engagementScore' },
          },
        },
      ]);

      // Get daily subscription trends
      const dailyTrends = await NewsletterSubscription.aggregate([
        {
          $match: {
            subscribedAt: { $gte: startDate, $lte: endDate },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$subscribedAt' },
              month: { $month: '$subscribedAt' },
              day: { $dayOfMonth: '$subscribedAt' },
            },
            count: { $sum: 1 },
            verified: {
              $sum: { $cond: [{ $eq: ['$isVerified', true] }, 1, 0] }
            },
          },
        },
        {
          $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 },
        },
      ]);

      // Get category preferences
      const categoryStats = await NewsletterSubscription.aggregate([
        { $match: { status: 'subscribed', isActive: true } },
        { $unwind: '$preferences.categories' },
        { $group: { _id: '$preferences.categories', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]);

      // Get frequency preferences
      const frequencyStats = await NewsletterSubscription.aggregate([
        { $match: { status: 'subscribed', isActive: true } },
        { $group: { _id: '$preferences.frequency', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]);

      return {
        ...analytics[0],
        dailyTrends,
        categoryStats,
        frequencyStats,
        timeframe,
        startDate,
        endDate,
      };
    } catch (error) {
      logger.error('Get subscriber analytics error:', error);
      throw error;
    }
  }

  // Clean up old unverified subscriptions
  async cleanupOldSubscriptions() {
    try {
      const cutoffDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000); // 7 days ago

      const result = await NewsletterSubscription.deleteMany({
        status: 'pending',
        isVerified: false,
        subscribedAt: { $lt: cutoffDate },
      });

      logger.info(`Cleaned up ${result.deletedCount} old unverified subscriptions`);

      return {
        deletedCount: result.deletedCount,
        message: `Cleaned up ${result.deletedCount} old unverified subscriptions`,
      };
    } catch (error) {
      logger.error('Cleanup old subscriptions error:', error);
      throw error;
    }
  }

  // Get subscribers for specific campaign
  async getSubscribersForCampaign(campaignData) {
    try {
      const {
        categories = [],
        frequency = null,
        excludeUnsubscribed = true,
        excludeBounced = true,
        excludeComplained = true,
        limit = null,
      } = campaignData;

      const query = {
        status: 'subscribed',
        isActive: true,
        isVerified: true,
      };

      if (excludeUnsubscribed) {
        query.status = { $ne: 'unsubscribed' };
      }

      if (excludeBounced) {
        query.status = { $ne: 'bounced' };
      }

      if (excludeComplained) {
        query.status = { $ne: 'complained' };
      }

      if (categories.length > 0) {
        query['preferences.categories'] = { $in: categories };
      }

      if (frequency) {
        query['preferences.frequency'] = frequency;
      }

      let queryBuilder = NewsletterSubscription.find(query)
        .select('email firstName lastName preferences unsubscribeToken lastEmailSent emailCount');

      if (limit) {
        queryBuilder = queryBuilder.limit(limit);
      }

      const subscribers = await queryBuilder;

      return subscribers;
    } catch (error) {
      logger.error('Get subscribers for campaign error:', error);
      throw error;
    }
  }

  // Record email bounce
  async recordBounce(email) {
    try {
      const subscription = await NewsletterSubscription.findOne({ email });
      if (subscription) {
        await subscription.recordBounce();
        logger.info(`Recorded bounce for: ${email}`);
      }
    } catch (error) {
      logger.error('Record bounce error:', error);
      throw error;
    }
  }

  // Record email complaint
  async recordComplaint(email) {
    try {
      const subscription = await NewsletterSubscription.findOne({ email });
      if (subscription) {
        await subscription.recordComplaint();
        logger.info(`Recorded complaint for: ${email}`);
      }
    } catch (error) {
      logger.error('Record complaint error:', error);
      throw error;
    }
  }
}

module.exports = new NewsletterService();
