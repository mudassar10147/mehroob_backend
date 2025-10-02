const Blog = require('../models/Blog');
const User = require('../models/User');
const logger = require('../config/logger');

class BlogController {
  // Create new blog post
  async createBlog(req, res, next) {
    try {
      const blogData = {
        ...req.body,
        author: req.user.id,
        lastModifiedBy: req.user.id,
      };

      const blog = new Blog(blogData);
      await blog.save();

      // Populate author information
      await blog.populate('author', 'name email avatar');

      logger.info(`New blog created: ${blog.title} by ${req.user.email}`);

      res.status(201).json({
        success: true,
        message: 'Blog post created successfully',
        data: { blog },
      });
    } catch (error) {
      logger.error('Create blog controller error:', error);
      next(error);
    }
  }

  // Get all blogs with filtering and pagination
  async getAllBlogs(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const {
        status = 'published',
        category,
        tag,
        search,
        featured,
        pinned,
        author,
        sortBy = 'publishedAt',
        sortOrder = 'desc',
      } = req.query;

      // Build query
      const query = {};

      // Status filter
      if (status === 'published') {
        query.status = 'published';
        query.isPublic = true;
        query.$or = [
          { publishedAt: { $lte: new Date() } },
          { publishedAt: null }
        ];
      } else if (status === 'draft') {
        query.status = 'draft';
      } else if (status === 'all') {
        // For admin users, show all blogs
        if (req.user.role !== 'admin') {
          return res.status(403).json({
            success: false,
            message: 'Access denied. Admin privileges required.',
          });
        }
      }

      // Category filter
      if (category) {
        query.category = category;
      }

      // Tag filter
      if (tag) {
        query.tags = { $in: [tag.toLowerCase()] };
      }

      // Search filter
      if (search) {
        query.$text = { $search: search };
      }

      // Featured filter
      if (featured === 'true') {
        query.isFeatured = true;
      }

      // Pinned filter
      if (pinned === 'true') {
        query.isPinned = true;
      }

      // Author filter
      if (author) {
        query.author = author;
      }

      // Sort options
      const sortOptions = {};
      sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

      // Get blogs with pagination
      const blogs = await Blog.find(query)
        .populate('author', 'name email avatar')
        .sort(sortOptions)
        .skip(skip)
        .limit(limit);

      // Get total count for pagination
      const total = await Blog.countDocuments(query);

      res.status(200).json({
        success: true,
        data: {
          blogs,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit,
          },
        },
      });
    } catch (error) {
      logger.error('Get all blogs controller error:', error);
      next(error);
    }
  }

  // Get current user's blogs
  async getMyBlogs(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      const {
        status,
        category,
        tag,
        search,
        sortBy = 'createdAt',
        sortOrder = 'desc',
      } = req.query;

      // Build query for current user's blogs
      const query = {
        author: req.user.id,
      };

      // Add status filter if provided
      if (status) {
        query.status = status;
      }

      // Add category filter if provided
      if (category) {
        query.category = category;
      }

      // Add tag filter if provided
      if (tag) {
        query.tags = { $in: [tag] };
      }

      // Add search filter if provided
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } },
          { excerpt: { $regex: search, $options: 'i' } },
        ];
      }

      // Sort options
      const sortOptions = {};
      sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

      // Get blogs with pagination
      const blogs = await Blog.find(query)
        .populate('author', 'name email avatar')
        .sort(sortOptions)
        .skip(skip)
        .limit(limit);

      // Get total count for pagination
      const total = await Blog.countDocuments(query);

      res.status(200).json({
        success: true,
        data: {
          blogs,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit,
          },
        },
      });
    } catch (error) {
      logger.error('Get my blogs controller error:', error);
      next(error);
    }
  }

  // Get blog by slug
  async getBlogBySlug(req, res, next) {
    try {
      const { slug } = req.params;
      
      const blog = await Blog.findOne({ slug })
        .populate('author', 'name email avatar')
        .populate('lastModifiedBy', 'name email');

      if (!blog) {
        return res.status(404).json({
          success: false,
          message: 'Blog post not found',
        });
      }

      // Check if user can view the blog
      if (blog.status === 'draft' && !blog.canEdit(req.user?.id, req.user?.role)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. This blog post is not published.',
        });
      }

      // Increment views for published blogs
      if (blog.status === 'published') {
        await blog.incrementViews();
      }

      res.status(200).json({
        success: true,
        data: { blog },
      });
    } catch (error) {
      logger.error('Get blog by slug controller error:', error);
      next(error);
    }
  }

  // Get blog by ID (for editing)
  async getBlogById(req, res, next) {
    try {
      const { id } = req.params;
      
      const blog = await Blog.findById(id)
        .populate('author', 'name email avatar')
        .populate('lastModifiedBy', 'name email');

      if (!blog) {
        return res.status(404).json({
          success: false,
          message: 'Blog post not found',
        });
      }

      // Check if user can view the blog
      if (!blog.canEdit(req.user.id, req.user.role)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only view your own blog posts.',
        });
      }

      res.status(200).json({
        success: true,
        data: { blog },
      });
    } catch (error) {
      logger.error('Get blog by ID controller error:', error);
      next(error);
    }
  }

  // Update blog post
  async updateBlog(req, res, next) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const blog = await Blog.findById(id);

      if (!blog) {
        return res.status(404).json({
          success: false,
          message: 'Blog post not found',
        });
      }

      // Check if user can edit the blog
      if (!blog.canEdit(req.user.id, req.user.role)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only edit your own blog posts.',
        });
      }

      // Update blog
      Object.assign(blog, updates);
      blog.lastModifiedBy = req.user.id;
      await blog.save();

      // Populate author information
      await blog.populate('author', 'name email avatar');
      await blog.populate('lastModifiedBy', 'name email');

      logger.info(`Blog updated: ${blog.title} by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Blog post updated successfully',
        data: { blog },
      });
    } catch (error) {
      logger.error('Update blog controller error:', error);
      next(error);
    }
  }

  // Delete blog post
  async deleteBlog(req, res, next) {
    try {
      const { id } = req.params;

      const blog = await Blog.findById(id);

      if (!blog) {
        return res.status(404).json({
          success: false,
          message: 'Blog post not found',
        });
      }

      // Check if user can delete the blog
      if (!blog.canDelete(req.user.id, req.user.role)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only delete your own blog posts.',
        });
      }

      await Blog.findByIdAndDelete(id);

      logger.info(`Blog deleted: ${blog.title} by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Blog post deleted successfully',
      });
    } catch (error) {
      logger.error('Delete blog controller error:', error);
      next(error);
    }
  }

  // Publish blog post
  async publishBlog(req, res, next) {
    try {
      const { id } = req.params;

      const blog = await Blog.findById(id);

      if (!blog) {
        return res.status(404).json({
          success: false,
          message: 'Blog post not found',
        });
      }

      // Check if user can edit the blog
      if (!blog.canEdit(req.user.id, req.user.role)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only publish your own blog posts.',
        });
      }

      // Publish the blog
      blog.status = 'published';
      blog.publishedAt = new Date();
      blog.lastModifiedBy = req.user.id;
      await blog.save();

      // Populate author information
      await blog.populate('author', 'name email avatar');

      logger.info(`Blog published: ${blog.title} by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Blog post published successfully',
        data: { blog },
      });
    } catch (error) {
      logger.error('Publish blog controller error:', error);
      next(error);
    }
  }

  // Unpublish blog post
  async unpublishBlog(req, res, next) {
    try {
      const { id } = req.params;

      const blog = await Blog.findById(id);

      if (!blog) {
        return res.status(404).json({
          success: false,
          message: 'Blog post not found',
        });
      }

      // Check if user can edit the blog
      if (!blog.canEdit(req.user.id, req.user.role)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only unpublish your own blog posts.',
        });
      }

      // Unpublish the blog
      blog.status = 'draft';
      blog.lastModifiedBy = req.user.id;
      await blog.save();

      logger.info(`Blog unpublished: ${blog.title} by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Blog post unpublished successfully',
        data: { blog },
      });
    } catch (error) {
      logger.error('Unpublish blog controller error:', error);
      next(error);
    }
  }

  // Like blog post
  async likeBlog(req, res, next) {
    try {
      const { id } = req.params;

      const blog = await Blog.findById(id);

      if (!blog) {
        return res.status(404).json({
          success: false,
          message: 'Blog post not found',
        });
      }

      // Check if blog is published
      if (blog.status !== 'published') {
        return res.status(403).json({
          success: false,
          message: 'Cannot like unpublished blog post',
        });
      }

      await blog.incrementLikes();

      logger.info(`Blog liked: ${blog.title} by ${req.user.email}`);

      res.status(200).json({
        success: true,
        message: 'Blog post liked successfully',
        data: { likes: blog.likes },
      });
    } catch (error) {
      logger.error('Like blog controller error:', error);
      next(error);
    }
  }

  // Get blog statistics
  async getBlogStats(req, res, next) {
    try {
      const stats = await Blog.getStats();
      const categoryStats = await Blog.aggregate([
        { $match: { status: 'published' } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]);

      const tagStats = await Blog.aggregate([
        { $match: { status: 'published' } },
        { $unwind: '$tags' },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]);

      const authorStats = await Blog.aggregate([
        { $match: { status: 'published' } },
        { $group: { _id: '$author', count: { $sum: 1 } } },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'author' } },
        { $unwind: '$author' },
        { $project: { _id: 1, count: 1, 'author.name': 1, 'author.email': 1 } },
        { $sort: { count: -1 } }
      ]);

      res.status(200).json({
        success: true,
        data: {
          ...stats[0],
          categoryStats,
          tagStats,
          authorStats,
        },
      });
    } catch (error) {
      logger.error('Get blog stats controller error:', error);
      next(error);
    }
  }

  // Get featured blogs
  async getFeaturedBlogs(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 5;
      
      const blogs = await Blog.findFeatured()
        .populate('author', 'name email avatar')
        .limit(limit);

      res.status(200).json({
        success: true,
        data: { blogs },
      });
    } catch (error) {
      logger.error('Get featured blogs controller error:', error);
      next(error);
    }
  }

  // Get blogs by category
  async getBlogsByCategory(req, res, next) {
    try {
      const { category } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      const blogs = await Blog.findByCategory(category)
        .populate('author', 'name email avatar')
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Blog.countDocuments({
        status: 'published',
        isPublic: true,
        category,
        $or: [
          { publishedAt: { $lte: new Date() } },
          { publishedAt: null }
        ]
      });

      res.status(200).json({
        success: true,
        data: {
          blogs,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit,
          },
        },
      });
    } catch (error) {
      logger.error('Get blogs by category controller error:', error);
      next(error);
    }
  }

  // Search blogs
  async searchBlogs(req, res, next) {
    try {
      const { q } = req.query;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Search query is required',
        });
      }

      const blogs = await Blog.searchBlogs(q)
        .populate('author', 'name email avatar')
        .skip(skip)
        .limit(limit);

      const total = await Blog.countDocuments({
        status: 'published',
        isPublic: true,
        $text: { $search: q },
        $or: [
          { publishedAt: { $lte: new Date() } },
          { publishedAt: null }
        ]
      });

      res.status(200).json({
        success: true,
        data: {
          blogs,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit,
          },
          query: q,
        },
      });
    } catch (error) {
      logger.error('Search blogs controller error:', error);
      next(error);
    }
  }
}

module.exports = new BlogController();
