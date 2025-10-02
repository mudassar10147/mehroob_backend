const request = require('supertest');
const app = require('../../src/app');
const User = require('../../src/models/User');

describe('Admin API', () => {
  let adminToken;
  let adminUser;

  beforeAll(async () => {
    // Create admin user for testing
    adminUser = await User.create({
      name: 'Test Admin',
      email: 'admin@test.com',
      password: 'Admin123!@#',
      role: 'admin',
      isEmailVerified: true,
      isActive: true,
    });
  });

  describe('POST /api/admin/login', () => {
    it('should login admin with valid credentials', async () => {
      const response = await request(app)
        .post('/api/admin/login')
        .send({
          email: 'admin@test.com',
          password: 'Admin123!@#',
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Admin login successful');
      expect(response.body.data.admin).toBeDefined();
      expect(response.body.data.accessToken).toBeDefined();
      expect(response.body.data.refreshToken).toBeDefined();

      adminToken = response.body.data.accessToken;
    });

    it('should not login with invalid credentials', async () => {
      const response = await request(app)
        .post('/api/admin/login')
        .send({
          email: 'admin@test.com',
          password: 'wrongpassword',
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid credentials');
    });

    it('should not allow non-admin users to login', async () => {
      // Create regular user
      await User.create({
        name: 'Regular User',
        email: 'user@test.com',
        password: 'User123!@#',
        role: 'user',
        isEmailVerified: true,
        isActive: true,
      });

      const response = await request(app)
        .post('/api/admin/login')
        .send({
          email: 'user@test.com',
          password: 'User123!@#',
        })
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Access denied. Admin privileges required.');
    });
  });

  describe('GET /api/admin/profile', () => {
    it('should get admin profile with valid token', async () => {
      const response = await request(app)
        .get('/api/admin/profile')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.admin).toBeDefined();
      expect(response.body.data.admin.role).toBe('admin');
    });

    it('should not get profile without token', async () => {
      const response = await request(app)
        .get('/api/admin/profile')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('No token, authorization denied');
    });
  });

  describe('GET /api/admin/dashboard/stats', () => {
    it('should get dashboard statistics', async () => {
      const response = await request(app)
        .get('/api/admin/dashboard/stats')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.totalUsers).toBeDefined();
      expect(response.body.data.activeUsers).toBeDefined();
      expect(response.body.data.adminUsers).toBeDefined();
    });
  });

  describe('GET /api/admin/users', () => {
    beforeEach(async () => {
      // Create test users
      await User.create({
        name: 'Test User 1',
        email: 'user1@test.com',
        password: 'User123!@#',
        role: 'user',
        isEmailVerified: true,
        isActive: true,
      });

      await User.create({
        name: 'Test User 2',
        email: 'user2@test.com',
        password: 'User123!@#',
        role: 'user',
        isEmailVerified: false,
        isActive: false,
      });
    });

    it('should get all users with pagination', async () => {
      const response = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.users).toBeDefined();
      expect(response.body.data.pagination).toBeDefined();
    });

    it('should filter users by role', async () => {
      const response = await request(app)
        .get('/api/admin/users?role=user')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.users.every(user => user.role === 'user')).toBe(true);
    });

    it('should filter users by active status', async () => {
      const response = await request(app)
        .get('/api/admin/users?isActive=true')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.users.every(user => user.isActive === true)).toBe(true);
    });
  });

  describe('PUT /api/admin/users/:id/status', () => {
    let testUser;

    beforeEach(async () => {
      testUser = await User.create({
        name: 'Status Test User',
        email: 'statustest@test.com',
        password: 'User123!@#',
        role: 'user',
        isEmailVerified: true,
        isActive: true,
      });
    });

    it('should update user status', async () => {
      const response = await request(app)
        .put(`/api/admin/users/${testUser._id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isActive: false })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('User deactivated successfully');
    });
  });

  describe('POST /api/admin/create-admin', () => {
    it('should create new admin user', async () => {
      const response = await request(app)
        .post('/api/admin/create-admin')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'New Admin',
          email: 'newadmin@test.com',
          password: 'NewAdmin123!@#',
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Admin user created successfully');
      expect(response.body.data.admin.role).toBe('admin');
    });

    it('should not create admin with existing email', async () => {
      const response = await request(app)
        .post('/api/admin/create-admin')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Duplicate Admin',
          email: 'admin@test.com', // Already exists
          password: 'Duplicate123!@#',
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('User already exists with this email');
    });
  });
});
