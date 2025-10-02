const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../src/app');
const NewsletterSubscription = require('../../src/models/NewsletterSubscription');
const User = require('../../src/models/User');

describe('Newsletter API Integration Tests', () => {
  let adminToken;
  let userToken;
  let adminUser;
  let regularUser;

  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/test_newsletter_api');
  });

  afterAll(async () => {
    // Clean up and disconnect
    await NewsletterSubscription.deleteMany({});
    await User.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clean up before each test
    await NewsletterSubscription.deleteMany({});
    await User.deleteMany({});

    // Create admin user
    adminUser = new User({
      name: 'Admin User',
      email: 'admin@test.com',
      password: 'Admin123!@#',
      role: 'admin',
    });
    await adminUser.save();

    // Create regular user
    regularUser = new User({
      name: 'Regular User',
      email: 'user@test.com',
      password: 'User123!@#',
      role: 'user',
    });
    await regularUser.save();

    // Get auth tokens
    const adminLoginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'Admin123!@#',
      });

    adminToken = adminLoginResponse.body.data.token;

    const userLoginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'user@test.com',
        password: 'User123!@#',
      });

    userToken = userLoginResponse.body.data.token;
  });

  describe('POST /api/newsletter/subscribe', () => {
    it('should subscribe a new email successfully', async () => {
      const subscriptionData = {
        email: 'newuser@example.com',
        firstName: 'John',
        lastName: 'Doe',
        preferences: {
          frequency: 'weekly',
          categories: ['startup-updates', 'product-news'],
        },
      };

      const response = await request(app)
        .post('/api/newsletter/subscribe')
        .send(subscriptionData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Successfully subscribed');
      expect(response.body.data.subscription.email).toBe('newuser@example.com');
      expect(response.body.data.subscription.status).toBe('pending');
      expect(response.body.data.subscription.isVerified).toBe(false);
    });

    it('should handle duplicate email subscription', async () => {
      // First subscription
      await request(app)
        .post('/api/newsletter/subscribe')
        .send({
          email: 'duplicate@example.com',
          firstName: 'John',
        });

      // Second subscription with same email
      const response = await request(app)
        .post('/api/newsletter/subscribe')
        .send({
          email: 'duplicate@example.com',
          firstName: 'Jane',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already subscribed');
    });

    it('should validate email format', async () => {
      const response = await request(app)
        .post('/api/newsletter/subscribe')
        .send({
          email: 'invalid-email',
          firstName: 'John',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });

    it('should handle resubscription of unsubscribed email', async () => {
      // Create unsubscribed subscription
      const subscription = new NewsletterSubscription({
        email: 'resubscribe@example.com',
        status: 'unsubscribed',
        isActive: false,
      });
      await subscription.save();

      const response = await request(app)
        .post('/api/newsletter/subscribe')
        .send({
          email: 'resubscribe@example.com',
          firstName: 'John',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('resubscribed');
    });
  });

  describe('GET /api/newsletter/verify/:token', () => {
    it('should verify subscription with valid token', async () => {
      // Create subscription with verification token
      const subscription = new NewsletterSubscription({
        email: 'verify@example.com',
        verificationToken: 'valid-token',
        verificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
      });
      await subscription.save();

      const response = await request(app)
        .get('/api/newsletter/verify/valid-token');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('successfully verified');
    });

    it('should reject invalid verification token', async () => {
      const response = await request(app)
        .get('/api/newsletter/verify/invalid-token');

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid or expired');
    });

    it('should reject expired verification token', async () => {
      // Create subscription with expired token
      const subscription = new NewsletterSubscription({
        email: 'expired@example.com',
        verificationToken: 'expired-token',
        verificationExpires: new Date(Date.now() - 24 * 60 * 60 * 1000), // 24 hours ago
      });
      await subscription.save();

      const response = await request(app)
        .get('/api/newsletter/verify/expired-token');

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid or expired');
    });
  });

  describe('GET /api/newsletter/unsubscribe/:token', () => {
    it('should unsubscribe with valid token', async () => {
      // Create subscription with unsubscribe token
      const subscription = new NewsletterSubscription({
        email: 'unsubscribe@example.com',
        status: 'subscribed',
        isActive: true,
        unsubscribeToken: 'valid-unsubscribe-token',
      });
      await subscription.save();

      const response = await request(app)
        .get('/api/newsletter/unsubscribe/valid-unsubscribe-token');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Successfully unsubscribed');
    });

    it('should reject invalid unsubscribe token', async () => {
      const response = await request(app)
        .get('/api/newsletter/unsubscribe/invalid-token');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid unsubscribe link');
    });
  });

  describe('GET /api/newsletter/status/:email', () => {
    it('should return subscription status for existing email', async () => {
      // Create subscription
      const subscription = new NewsletterSubscription({
        email: 'status@example.com',
        firstName: 'John',
        lastName: 'Doe',
        status: 'subscribed',
        isVerified: true,
      });
      await subscription.save();

      const response = await request(app)
        .get('/api/newsletter/status/status@example.com');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.subscription.email).toBe('status@example.com');
      expect(response.body.data.subscription.status).toBe('subscribed');
    });

    it('should return 404 for non-existing email', async () => {
      const response = await request(app)
        .get('/api/newsletter/status/nonexistent@example.com');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });
  });

  describe('PUT /api/newsletter/preferences/:email', () => {
    it('should update preferences for subscribed email', async () => {
      // Create subscription
      const subscription = new NewsletterSubscription({
        email: 'preferences@example.com',
        status: 'subscribed',
        preferences: {
          frequency: 'weekly',
          categories: ['startup-updates'],
        },
      });
      await subscription.save();

      const newPreferences = {
        frequency: 'daily',
        categories: ['startup-updates', 'technology'],
        notifications: {
          newPosts: false,
          weeklyDigest: true,
        },
      };

      const response = await request(app)
        .put('/api/newsletter/preferences/preferences@example.com')
        .send({ preferences: newPreferences });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('updated successfully');
      expect(response.body.data.subscription.preferences.frequency).toBe('daily');
    });

    it('should return 404 for non-existing email', async () => {
      const response = await request(app)
        .put('/api/newsletter/preferences/nonexistent@example.com')
        .send({
          preferences: { frequency: 'daily' },
        });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });
  });

  describe('POST /api/newsletter/resend-verification', () => {
    it('should resend verification for pending subscription', async () => {
      // Create pending subscription
      const subscription = new NewsletterSubscription({
        email: 'resend@example.com',
        status: 'pending',
        isVerified: false,
      });
      await subscription.save();

      const response = await request(app)
        .post('/api/newsletter/resend-verification')
        .send({ email: 'resend@example.com' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('sent successfully');
    });

    it('should return 404 for non-pending subscription', async () => {
      const response = await request(app)
        .post('/api/newsletter/resend-verification')
        .send({ email: 'nonexistent@example.com' });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });
  });

  describe('GET /api/newsletter/my-subscriptions', () => {
    it('should require authentication', async () => {
      const response = await request(app)
        .get('/api/newsletter/my-subscriptions');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should return user subscriptions when authenticated', async () => {
      // Create subscriptions for the user
      const subscriptions = [
        {
          email: 'user1@test.com',
          status: 'subscribed',
          isVerified: true,
        },
        {
          email: 'user2@test.com',
          status: 'pending',
          isVerified: false,
        },
      ];

      await NewsletterSubscription.insertMany(subscriptions);

      const response = await request(app)
        .get('/api/newsletter/my-subscriptions')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.subscriptions).toBeDefined();
    });
  });

  describe('Admin Endpoints', () => {
    describe('GET /api/newsletter/admin/subscriptions', () => {
      it('should require admin authentication', async () => {
        const response = await request(app)
          .get('/api/newsletter/admin/subscriptions');

        expect(response.status).toBe(401);
      });

      it('should return all subscriptions for admin', async () => {
        // Create test subscriptions
        const subscriptions = [
          {
            email: 'admin1@example.com',
            status: 'subscribed',
            isVerified: true,
          },
          {
            email: 'admin2@example.com',
            status: 'pending',
            isVerified: false,
          },
        ];

        await NewsletterSubscription.insertMany(subscriptions);

        const response = await request(app)
          .get('/api/newsletter/admin/subscriptions')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.subscriptions).toHaveLength(2);
        expect(response.body.data.pagination).toBeDefined();
      });

      it('should support filtering by status', async () => {
        // Create test subscriptions
        const subscriptions = [
          {
            email: 'subscribed@example.com',
            status: 'subscribed',
            isVerified: true,
          },
          {
            email: 'pending@example.com',
            status: 'pending',
            isVerified: false,
          },
        ];

        await NewsletterSubscription.insertMany(subscriptions);

        const response = await request(app)
          .get('/api/newsletter/admin/subscriptions?status=subscribed')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.data.subscriptions).toHaveLength(1);
        expect(response.body.data.subscriptions[0].status).toBe('subscribed');
      });
    });

    describe('GET /api/newsletter/admin/stats', () => {
      it('should return subscription statistics', async () => {
        // Create test subscriptions
        const subscriptions = [
          {
            email: 'stats1@example.com',
            status: 'subscribed',
            isVerified: true,
            emailCount: 5,
          },
          {
            email: 'stats2@example.com',
            status: 'pending',
            isVerified: false,
          },
        ];

        await NewsletterSubscription.insertMany(subscriptions);

        const response = await request(app)
          .get('/api/newsletter/admin/stats')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.totalSubscriptions).toBe(2);
        expect(response.body.data.activeSubscriptions).toBe(1);
        expect(response.body.data.pendingSubscriptions).toBe(1);
      });
    });

    describe('GET /api/newsletter/admin/export', () => {
      it('should export subscriptions as JSON', async () => {
        // Create test subscription
        const subscription = new NewsletterSubscription({
          email: 'export@example.com',
          firstName: 'Export',
          lastName: 'User',
          status: 'subscribed',
          isVerified: true,
        });
        await subscription.save();

        const response = await request(app)
          .get('/api/newsletter/admin/export')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.subscriptions).toHaveLength(1);
      });

      it('should export subscriptions as CSV', async () => {
        // Create test subscription
        const subscription = new NewsletterSubscription({
          email: 'csv@example.com',
          firstName: 'CSV',
          lastName: 'User',
          status: 'subscribed',
          isVerified: true,
        });
        await subscription.save();

        const response = await request(app)
          .get('/api/newsletter/admin/export?format=csv')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.headers['content-type']).toContain('text/csv');
        expect(response.text).toContain('Email,First Name,Last Name');
      });
    });

    describe('DELETE /api/newsletter/admin/subscriptions/:id', () => {
      it('should delete subscription', async () => {
        // Create test subscription
        const subscription = new NewsletterSubscription({
          email: 'delete@example.com',
          status: 'subscribed',
        });
        await subscription.save();

        const response = await request(app)
          .delete(`/api/newsletter/admin/subscriptions/${subscription._id}`)
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toContain('deleted successfully');

        // Verify deletion
        const deletedSubscription = await NewsletterSubscription.findById(subscription._id);
        expect(deletedSubscription).toBeNull();
      });

      it('should return 404 for non-existing subscription', async () => {
        const fakeId = new mongoose.Types.ObjectId();
        const response = await request(app)
          .delete(`/api/newsletter/admin/subscriptions/${fakeId}`)
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
      });
    });

    describe('POST /api/newsletter/admin/bulk-update', () => {
      it('should perform bulk unsubscribe', async () => {
        // Create test subscriptions
        const subscriptions = [
          {
            email: 'bulk1@example.com',
            status: 'subscribed',
            isActive: true,
          },
          {
            email: 'bulk2@example.com',
            status: 'subscribed',
            isActive: true,
          },
        ];

        const createdSubscriptions = await NewsletterSubscription.insertMany(subscriptions);
        const subscriptionIds = createdSubscriptions.map(sub => sub._id);

        const response = await request(app)
          .post('/api/newsletter/admin/bulk-update')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            action: 'unsubscribe',
            subscriptionIds,
          });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.modifiedCount).toBe(2);

        // Verify subscriptions were updated
        const updatedSubscriptions = await NewsletterSubscription.find({
          _id: { $in: subscriptionIds },
        });
        expect(updatedSubscriptions.every(sub => sub.status === 'unsubscribed')).toBe(true);
      });

      it('should validate bulk operation data', async () => {
        const response = await request(app)
          .post('/api/newsletter/admin/bulk-update')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            action: 'invalid-action',
            subscriptionIds: ['invalid-id'],
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle validation errors', async () => {
      const response = await request(app)
        .post('/api/newsletter/subscribe')
        .send({
          email: 'invalid-email',
          preferences: {
            frequency: 'invalid-frequency',
          },
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });

    it('should handle server errors gracefully', async () => {
      // Mock a server error by providing invalid data that causes a database error
      const response = await request(app)
        .post('/api/newsletter/subscribe')
        .send({
          email: 'test@example.com',
          preferences: {
            categories: ['invalid-category'],
          },
        });

      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
    });
  });
});
