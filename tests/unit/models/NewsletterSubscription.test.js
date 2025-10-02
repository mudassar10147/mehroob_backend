const mongoose = require('mongoose');
const NewsletterSubscription = require('../../../src/models/NewsletterSubscription');

describe('NewsletterSubscription Model', () => {
  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/test_newsletter');
  });

  afterAll(async () => {
    // Clean up and disconnect
    await NewsletterSubscription.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clean up before each test
    await NewsletterSubscription.deleteMany({});
  });

  describe('Schema Validation', () => {
    it('should create a valid subscription with required fields', async () => {
      const subscriptionData = {
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
      };

      const subscription = new NewsletterSubscription(subscriptionData);
      const savedSubscription = await subscription.save();

      expect(savedSubscription._id).toBeDefined();
      expect(savedSubscription.email).toBe('test@example.com');
      expect(savedSubscription.firstName).toBe('John');
      expect(savedSubscription.lastName).toBe('Doe');
      expect(savedSubscription.status).toBe('pending');
      expect(savedSubscription.isVerified).toBe(false);
    });

    it('should require email field', async () => {
      const subscriptionData = {
        firstName: 'John',
        lastName: 'Doe',
      };

      const subscription = new NewsletterSubscription(subscriptionData);
      
      await expect(subscription.save()).rejects.toThrow(/Email is required/);
    });

    it('should validate email format', async () => {
      const subscriptionData = {
        email: 'invalid-email',
        firstName: 'John',
        lastName: 'Doe',
      };

      const subscription = new NewsletterSubscription(subscriptionData);
      
      await expect(subscription.save()).rejects.toThrow(/Please enter a valid email/);
    });

    it('should enforce unique email constraint', async () => {
      const subscriptionData = {
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
      };

      const subscription1 = new NewsletterSubscription(subscriptionData);
      await subscription1.save();

      const subscription2 = new NewsletterSubscription(subscriptionData);
      
      await expect(subscription2.save()).rejects.toThrow(/duplicate key error/);
    });

    it('should validate status enum values', async () => {
      const subscriptionData = {
        email: 'test@example.com',
        status: 'invalid-status',
      };

      const subscription = new NewsletterSubscription(subscriptionData);
      
      await expect(subscription.save()).rejects.toThrow(/is not a valid enum value/);
    });

    it('should validate frequency enum values', async () => {
      const subscriptionData = {
        email: 'test@example.com',
        preferences: {
          frequency: 'invalid-frequency',
        },
      };

      const subscription = new NewsletterSubscription(subscriptionData);
      
      await expect(subscription.save()).rejects.toThrow(/is not a valid enum value/);
    });

    it('should validate category enum values', async () => {
      const subscriptionData = {
        email: 'test@example.com',
        preferences: {
          categories: ['invalid-category'],
        },
      };

      const subscription = new NewsletterSubscription(subscriptionData);
      
      await expect(subscription.save()).rejects.toThrow(/is not a valid enum value/);
    });
  });

  describe('Pre-save Middleware', () => {
    it('should generate verification token on save', async () => {
      const subscriptionData = {
        email: 'test@example.com',
      };

      const subscription = new NewsletterSubscription(subscriptionData);
      const savedSubscription = await subscription.save();

      expect(savedSubscription.verificationToken).toBeDefined();
      expect(savedSubscription.verificationExpires).toBeDefined();
      expect(savedSubscription.unsubscribeToken).toBeDefined();
    });

    it('should set verification expiry to 24 hours from now', async () => {
      const subscriptionData = {
        email: 'test@example.com',
      };

      const subscription = new NewsletterSubscription(subscriptionData);
      const savedSubscription = await subscription.save();

      const now = new Date();
      const expiry = new Date(savedSubscription.verificationExpires);
      const diffHours = (expiry - now) / (1000 * 60 * 60);

      expect(diffHours).toBeCloseTo(24, 1);
    });
  });

  describe('Virtual Properties', () => {
    it('should return full name when both first and last names are provided', async () => {
      const subscriptionData = {
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
      };

      const subscription = new NewsletterSubscription(subscriptionData);
      await subscription.save();

      expect(subscription.fullName).toBe('John Doe');
    });

    it('should return first name only when last name is not provided', async () => {
      const subscriptionData = {
        email: 'test@example.com',
        firstName: 'John',
      };

      const subscription = new NewsletterSubscription(subscriptionData);
      await subscription.save();

      expect(subscription.fullName).toBe('John');
    });

    it('should return last name only when first name is not provided', async () => {
      const subscriptionData = {
        email: 'test@example.com',
        lastName: 'Doe',
      };

      const subscription = new NewsletterSubscription(subscriptionData);
      await subscription.save();

      expect(subscription.fullName).toBe('Doe');
    });

    it('should return empty string when no names are provided', async () => {
      const subscriptionData = {
        email: 'test@example.com',
      };

      const subscription = new NewsletterSubscription(subscriptionData);
      await subscription.save();

      expect(subscription.fullName).toBe('');
    });

    it('should calculate subscription age in days', async () => {
      const subscriptionData = {
        email: 'test@example.com',
        subscribedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      };

      const subscription = new NewsletterSubscription(subscriptionData);
      await subscription.save();

      expect(subscription.subscriptionAge).toBe(5);
    });

    it('should calculate engagement score correctly', async () => {
      const subscriptionData = {
        email: 'test@example.com',
        status: 'subscribed',
        isVerified: true,
        emailCount: 10,
        bounceCount: 0,
        complaintCount: 0,
        lastActivityAt: new Date(),
      };

      const subscription = new NewsletterSubscription(subscriptionData);
      await subscription.save();

      const score = subscription.engagementScore;
      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThanOrEqual(100);
    });
  });

  describe('Static Methods', () => {
    beforeEach(async () => {
      // Create test subscriptions
      const subscriptions = [
        {
          email: 'subscribed1@example.com',
          status: 'subscribed',
          isActive: true,
          isVerified: true,
          preferences: { categories: ['startup-updates'] },
        },
        {
          email: 'subscribed2@example.com',
          status: 'subscribed',
          isActive: true,
          isVerified: true,
          preferences: { categories: ['product-news'] },
        },
        {
          email: 'pending@example.com',
          status: 'pending',
          isActive: true,
          isVerified: false,
        },
        {
          email: 'unsubscribed@example.com',
          status: 'unsubscribed',
          isActive: false,
          isVerified: true,
        },
      ];

      await NewsletterSubscription.insertMany(subscriptions);
    });

    it('should find active subscribers', async () => {
      const activeSubscribers = await NewsletterSubscription.findActiveSubscribers();
      
      expect(activeSubscribers).toHaveLength(2);
      expect(activeSubscribers.every(sub => sub.status === 'subscribed')).toBe(true);
      expect(activeSubscribers.every(sub => sub.isActive === true)).toBe(true);
      expect(activeSubscribers.every(sub => sub.isVerified === true)).toBe(true);
    });

    it('should find subscribers by category preference', async () => {
      const startupSubscribers = await NewsletterSubscription.findByCategoryPreference('startup-updates');
      
      expect(startupSubscribers).toHaveLength(1);
      expect(startupSubscribers[0].email).toBe('subscribed1@example.com');
    });

    it('should get subscription statistics', async () => {
      const stats = await NewsletterSubscription.getSubscriptionStats();
      
      expect(stats).toHaveLength(1);
      expect(stats[0].totalSubscriptions).toBe(4);
      expect(stats[0].activeSubscriptions).toBe(2);
      expect(stats[0].pendingSubscriptions).toBe(1);
      expect(stats[0].unsubscribedCount).toBe(1);
      expect(stats[0].verifiedSubscriptions).toBe(3);
    });
  });

  describe('Instance Methods', () => {
    let subscription;

    beforeEach(async () => {
      const subscriptionData = {
        email: 'test@example.com',
        status: 'pending',
        isVerified: false,
        verificationToken: 'test-token',
        verificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
      };

      subscription = new NewsletterSubscription(subscriptionData);
      await subscription.save();
    });

    it('should verify subscription', async () => {
      await subscription.verifySubscription();

      expect(subscription.status).toBe('subscribed');
      expect(subscription.isVerified).toBe(true);
      expect(subscription.verifiedAt).toBeDefined();
      expect(subscription.verificationToken).toBeUndefined();
      expect(subscription.verificationExpires).toBeUndefined();
    });

    it('should unsubscribe', async () => {
      subscription.status = 'subscribed';
      subscription.isActive = true;
      await subscription.save();

      await subscription.unsubscribe();

      expect(subscription.status).toBe('unsubscribed');
      expect(subscription.isActive).toBe(false);
      expect(subscription.unsubscribedAt).toBeDefined();
    });

    it('should resubscribe', async () => {
      subscription.status = 'unsubscribed';
      subscription.isActive = false;
      subscription.unsubscribedAt = new Date();
      await subscription.save();

      await subscription.resubscribe();

      expect(subscription.status).toBe('subscribed');
      expect(subscription.isActive).toBe(true);
      expect(subscription.unsubscribedAt).toBeNull();
    });

    it('should update email activity', async () => {
      const initialCount = subscription.emailCount;
      const initialLastEmailSent = subscription.lastEmailSent;

      await subscription.updateEmailActivity();

      expect(subscription.emailCount).toBe(initialCount + 1);
      expect(subscription.lastEmailSent).toBeDefined();
      expect(subscription.lastEmailSent).not.toEqual(initialLastEmailSent);
    });

    it('should record bounce', async () => {
      const initialBounceCount = subscription.bounceCount;

      await subscription.recordBounce();

      expect(subscription.bounceCount).toBe(initialBounceCount + 1);
    });

    it('should mark as bounced after 3 bounces', async () => {
      subscription.bounceCount = 2;
      await subscription.save();

      await subscription.recordBounce();

      expect(subscription.status).toBe('bounced');
      expect(subscription.isActive).toBe(false);
    });

    it('should record complaint', async () => {
      const initialComplaintCount = subscription.complaintCount;

      await subscription.recordComplaint();

      expect(subscription.complaintCount).toBe(initialComplaintCount + 1);
      expect(subscription.status).toBe('complained');
      expect(subscription.isActive).toBe(false);
    });
  });

  describe('Default Values', () => {
    it('should set default values correctly', async () => {
      const subscriptionData = {
        email: 'test@example.com',
      };

      const subscription = new NewsletterSubscription(subscriptionData);
      await subscription.save();

      expect(subscription.status).toBe('pending');
      expect(subscription.isVerified).toBe(false);
      expect(subscription.isActive).toBe(true);
      expect(subscription.emailCount).toBe(0);
      expect(subscription.bounceCount).toBe(0);
      expect(subscription.complaintCount).toBe(0);
      expect(subscription.preferences.frequency).toBe('weekly');
      expect(subscription.preferences.notifications.newPosts).toBe(true);
      expect(subscription.preferences.notifications.weeklyDigest).toBe(true);
      expect(subscription.preferences.notifications.productUpdates).toBe(true);
      expect(subscription.preferences.notifications.companyNews).toBe(true);
    });
  });
});
