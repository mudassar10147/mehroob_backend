const request = require('supertest');
const app = require('../../src/app');
const Blog = require('../../src/models/Blog');
const User = require('../../src/models/User');

describe('Blog API', () => {
  let authToken;
  let adminToken;
  let testUser;
  let testAdmin;
  let testBlog;

  beforeAll(async () => {
    // Create test user
    testUser = await User.create({
      name: 'Test User',
      email: 'testuser@test.com',
      password: 'TestUser123!@#',
      role: 'user',
      isEmailVerified: true,
      isActive: true,
    });

    // Create test admin
    testAdmin = await User.create({
      name: 'Test Admin',
      email: 'testadmin@test.com',
      password: 'TestAdmin123!@#',
      role: 'admin',
      isEmailVerified: true,
      isActive: true,
    });

    // Login to get tokens
    const userLoginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'testuser@test.com',
        password: 'TestUser123!@#',
      });

    authToken = userLoginResponse.body.data.accessToken;

    const adminLoginResponse = await request(app)
      .post('/api/admin/login')
      .send({
        email: 'testadmin@test.com',
        password: 'TestAdmin123!@#',
      });

    adminToken = adminLoginResponse.body.data.accessToken;
  });

  describe('POST /api/blog', () => {
    it('should create a new blog post', async () => {
      const blogData = {
        title: 'Test Blog Post',
        excerpt: 'This is a test blog post excerpt',
        content: 'This is the full content of the test blog post. It should be at least 100 characters long to pass validation.',
        category: 'startup-updates',
        tags: ['test', 'blog'],
      };

      const response = await request(app)
        .post('/api/blog')
        .set('Authorization', `Bearer ${authToken}`)
        .send(blogData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Blog post created successfully');
      expect(response.body.data.blog).toBeDefined();
      expect(response.body.data.blog.title).toBe(blogData.title);
      expect(response.body.data.blog.author.id).toBe(testUser._id.toString());

      testBlog = response.body.data.blog;
    });

    it('should not create blog without authentication', async () => {
      const blogData = {
        title: 'Test Blog Post',
        excerpt: 'This is a test blog post excerpt',
        content: 'This is the full content of the test blog post.',
        category: 'startup-updates',
      };

      const response = await request(app)
        .post('/api/blog')
        .send(blogData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('No token, authorization denied');
    });

    it('should not create blog with invalid data', async () => {
      const blogData = {
        title: 'Hi', // Too short
        excerpt: 'Short', // Too short
        content: 'Short', // Too short
        category: 'invalid-category',
      };

      const response = await request(app)
        .post('/api/blog')
        .set('Authorization', `Bearer ${authToken}`)
        .send(blogData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
    });
  });

  describe('GET /api/blog', () => {
    it('should get all published blogs', async () => {
      const response = await request(app)
        .get('/api/blog')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.blogs).toBeDefined();
      expect(response.body.data.pagination).toBeDefined();
    });

    it('should filter blogs by category', async () => {
      const response = await request(app)
        .get('/api/blog?category=startup-updates')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.blogs.every(blog => blog.category === 'startup-updates')).toBe(true);
    });

    it('should search blogs', async () => {
      const response = await request(app)
        .get('/api/blog/search?q=test')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.blogs).toBeDefined();
    });
  });

  describe('GET /api/blog/:slug', () => {
    it('should get blog by slug', async () => {
      const response = await request(app)
        .get(`/api/blog/${testBlog.slug}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.blog).toBeDefined();
      expect(response.body.data.blog.slug).toBe(testBlog.slug);
    });

    it('should return 404 for non-existent blog', async () => {
      const response = await request(app)
        .get('/api/blog/non-existent-slug')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Blog post not found');
    });
  });

  describe('PUT /api/blog/:id', () => {
    it('should update blog post', async () => {
      const updateData = {
        title: 'Updated Test Blog Post',
        excerpt: 'Updated excerpt',
      };

      const response = await request(app)
        .put(`/api/blog/${testBlog.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Blog post updated successfully');
      expect(response.body.data.blog.title).toBe(updateData.title);
    });

    it('should not update blog without authentication', async () => {
      const updateData = {
        title: 'Updated Test Blog Post',
      };

      const response = await request(app)
        .put(`/api/blog/${testBlog.id}`)
        .send(updateData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should not update blog by other user', async () => {
      // Create another user
      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@test.com',
        password: 'Other123!@#',
        role: 'user',
        isEmailVerified: true,
        isActive: true,
      });

      const otherUserLogin = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'other@test.com',
          password: 'Other123!@#',
        });

      const otherUserToken = otherUserLogin.body.data.accessToken;

      const updateData = {
        title: 'Unauthorized Update',
      };

      const response = await request(app)
        .put(`/api/blog/${testBlog.id}`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send(updateData)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Access denied. You can only edit your own blog posts.');
    });
  });

  describe('PUT /api/blog/:id/publish', () => {
    it('should publish blog post', async () => {
      const response = await request(app)
        .put(`/api/blog/${testBlog.id}/publish`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Blog post published successfully');
      expect(response.body.data.blog.status).toBe('published');
    });
  });

  describe('POST /api/blog/:id/like', () => {
    it('should like blog post', async () => {
      const response = await request(app)
        .post(`/api/blog/${testBlog.id}/like`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Blog post liked successfully');
      expect(response.body.data.likes).toBeDefined();
    });
  });

  describe('DELETE /api/blog/:id', () => {
    it('should delete blog post', async () => {
      const response = await request(app)
        .delete(`/api/blog/${testBlog.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Blog post deleted successfully');
    });

    it('should not delete non-existent blog', async () => {
      const response = await request(app)
        .delete('/api/blog/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Blog post not found');
    });
  });

  describe('GET /api/blog/stats', () => {
    it('should get blog statistics', async () => {
      const response = await request(app)
        .get('/api/blog/stats')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.totalBlogs).toBeDefined();
      expect(response.body.data.publishedBlogs).toBeDefined();
    });
  });

  describe('Admin Endpoints', () => {
    it('should get all blogs as admin', async () => {
      const response = await request(app)
        .get('/api/blog/admin/all')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.blogs).toBeDefined();
    });

    it('should not access admin endpoints without admin role', async () => {
      const response = await request(app)
        .get('/api/blog/admin/all')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Access denied. Admin privileges required.');
    });
  });
});
