const Blog = require('../../../src/models/Blog');
const User = require('../../../src/models/User');

describe('Blog Model', () => {
  let author;

  beforeAll(async () => {
    author = await User.create({
      name: 'Test Author',
      email: 'author@test.com',
      password: 'Author123!@#',
      role: 'user',
      isEmailVerified: true,
      isActive: true,
    });
  });

  describe('Blog Creation', () => {
    it('should create a blog with valid data', async () => {
      const blogData = {
        title: 'Test Blog Post',
        excerpt: 'This is a test blog post excerpt',
        content: 'This is the full content of the test blog post. It should be at least 100 characters long to pass validation.',
        category: 'startup-updates',
        tags: ['test', 'blog'],
        author: author._id,
      };

      const blog = new Blog(blogData);
      const savedBlog = await blog.save();

      expect(savedBlog._id).toBeDefined();
      expect(savedBlog.title).toBe(blogData.title);
      expect(savedBlog.slug).toBe('test-blog-post');
      expect(savedBlog.excerpt).toBe(blogData.excerpt);
      expect(savedBlog.content).toBe(blogData.content);
      expect(savedBlog.category).toBe(blogData.category);
      expect(savedBlog.tags).toEqual(blogData.tags);
      expect(savedBlog.author.toString()).toBe(author._id.toString());
      expect(savedBlog.status).toBe('draft');
      expect(savedBlog.readingTime).toBeGreaterThan(0);
    });

    it('should not create a blog with invalid title', async () => {
      const blogData = {
        title: 'Hi', // Too short
        excerpt: 'This is a test blog post excerpt',
        content: 'This is the full content of the test blog post.',
        category: 'startup-updates',
        author: author._id,
      };

      const blog = new Blog(blogData);
      await expect(blog.save()).rejects.toThrow();
    });

    it('should not create a blog with invalid category', async () => {
      const blogData = {
        title: 'Test Blog Post',
        excerpt: 'This is a test blog post excerpt',
        content: 'This is the full content of the test blog post.',
        category: 'invalid-category',
        author: author._id,
      };

      const blog = new Blog(blogData);
      await expect(blog.save()).rejects.toThrow();
    });

    it('should generate unique slug', async () => {
      const blogData1 = {
        title: 'Test Blog Post',
        excerpt: 'This is a test blog post excerpt',
        content: 'This is the full content of the test blog post.',
        category: 'startup-updates',
        author: author._id,
      };

      const blogData2 = {
        title: 'Test Blog Post',
        excerpt: 'This is another test blog post excerpt',
        content: 'This is the full content of another test blog post.',
        category: 'startup-updates',
        author: author._id,
      };

      const blog1 = new Blog(blogData1);
      await blog1.save();

      const blog2 = new Blog(blogData2);
      await blog2.save();

      expect(blog1.slug).toBe('test-blog-post');
      expect(blog2.slug).toBe('test-blog-post-1');
    });
  });

  describe('Blog Methods', () => {
    let blog;

    beforeEach(async () => {
      blog = new Blog({
        title: 'Test Blog Post',
        excerpt: 'This is a test blog post excerpt',
        content: 'This is the full content of the test blog post.',
        category: 'startup-updates',
        author: author._id,
      });
      await blog.save();
    });

    it('should increment views', async () => {
      const initialViews = blog.views;
      await blog.incrementViews();
      expect(blog.views).toBe(initialViews + 1);
    });

    it('should increment likes', async () => {
      const initialLikes = blog.likes;
      await blog.incrementLikes();
      expect(blog.likes).toBe(initialLikes + 1);
    });

    it('should check if user can edit', () => {
      expect(blog.canEdit(author._id, 'user')).toBe(true);
      expect(blog.canEdit(author._id, 'admin')).toBe(true);
      
      const otherUserId = new User()._id;
      expect(blog.canEdit(otherUserId, 'user')).toBe(false);
      expect(blog.canEdit(otherUserId, 'admin')).toBe(true);
    });

    it('should check if user can delete', () => {
      expect(blog.canDelete(author._id, 'user')).toBe(true);
      expect(blog.canDelete(author._id, 'admin')).toBe(true);
      
      const otherUserId = new User()._id;
      expect(blog.canDelete(otherUserId, 'user')).toBe(false);
      expect(blog.canDelete(otherUserId, 'admin')).toBe(true);
    });
  });

  describe('Blog Statics', () => {
    beforeEach(async () => {
      // Create test blogs
      await Blog.create({
        title: 'Published Blog 1',
        excerpt: 'This is a published blog post',
        content: 'This is the full content of the published blog post.',
        category: 'startup-updates',
        status: 'published',
        isPublic: true,
        publishedAt: new Date(),
        author: author._id,
      });

      await Blog.create({
        title: 'Published Blog 2',
        excerpt: 'This is another published blog post',
        content: 'This is the full content of another published blog post.',
        category: 'product-news',
        status: 'published',
        isPublic: true,
        publishedAt: new Date(),
        author: author._id,
      });

      await Blog.create({
        title: 'Draft Blog',
        excerpt: 'This is a draft blog post',
        content: 'This is the full content of the draft blog post.',
        category: 'startup-updates',
        status: 'draft',
        author: author._id,
      });
    });

    it('should find published blogs', async () => {
      const publishedBlogs = await Blog.findPublished();
      expect(publishedBlogs).toHaveLength(2);
      expect(publishedBlogs.every(blog => blog.status === 'published')).toBe(true);
    });

    it('should find blogs by category', async () => {
      const startupBlogs = await Blog.findByCategory('startup-updates');
      expect(startupBlogs).toHaveLength(1);
      expect(startupBlogs[0].category).toBe('startup-updates');
    });

    it('should get blog statistics', async () => {
      const stats = await Blog.getStats();
      expect(stats[0].totalBlogs).toBe(3);
      expect(stats[0].publishedBlogs).toBe(2);
      expect(stats[0].draftBlogs).toBe(1);
    });
  });

  describe('Blog Pre-save Middleware', () => {
    it('should set publishedAt when status changes to published', async () => {
      const blog = new Blog({
        title: 'Test Blog Post',
        excerpt: 'This is a test blog post excerpt',
        content: 'This is the full content of the test blog post.',
        category: 'startup-updates',
        author: author._id,
      });

      await blog.save();
      expect(blog.publishedAt).toBeNull();

      blog.status = 'published';
      await blog.save();
      expect(blog.publishedAt).toBeDefined();
    });

    it('should calculate reading time', async () => {
      const blog = new Blog({
        title: 'Test Blog Post',
        excerpt: 'This is a test blog post excerpt',
        content: 'This is the full content of the test blog post. '.repeat(50), // Long content
        category: 'startup-updates',
        author: author._id,
      });

      await blog.save();
      expect(blog.readingTime).toBeGreaterThan(0);
    });
  });
});
