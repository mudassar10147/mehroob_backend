const Blog = require('../models/Blog');
const User = require('../models/User');
const logger = require('../config/logger');

class BlogService {
  // Generate unique slug
  async generateUniqueSlug(title, excludeId = null) {
    let baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');

    let slug = baseSlug;
    let counter = 1;

    while (true) {
      const existingBlog = await Blog.findOne({ 
        slug,
        ...(excludeId && { _id: { $ne: excludeId } })
      });

      if (!existingBlog) {
        break;
      }

      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    return slug;
  }

  // Get blog analytics
  async getBlogAnalytics(blogId) {
    try {
      const blog = await Blog.findById(blogId);
      if (!blog) {
        throw new Error('Blog not found');
      }

      // Get views over time (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      // This would require a separate analytics collection in a real app
      // For now, we'll return basic stats
      return {
        totalViews: blog.views,
        totalLikes: blog.likes,
        readingTime: blog.readingTime,
        publishedAt: blog.publishedAt,
        lastModified: blog.updatedAt,
      };
    } catch (error) {
      logger.error('Get blog analytics error:', error);
      throw error;
    }
  }

  // Get trending blogs
  async getTrendingBlogs(limit = 10, days = 7) {
    try {
      const daysAgo = new Date();
      daysAgo.setDate(daysAgo.getDate() - days);

      const blogs = await Blog.find({
        status: 'published',
        isPublic: true,
        publishedAt: { $gte: daysAgo },
        $or: [
          { publishedAt: { $lte: new Date() } },
          { publishedAt: null }
        ]
      })
        .populate('author', 'name email avatar')
        .sort({ views: -1, likes: -1, publishedAt: -1 })
        .limit(limit);

      return blogs;
    } catch (error) {
      logger.error('Get trending blogs error:', error);
      throw error;
    }
  }

  // Get related blogs
  async getRelatedBlogs(blogId, limit = 5) {
    try {
      const blog = await Blog.findById(blogId);
      if (!blog) {
        throw new Error('Blog not found');
      }

      const relatedBlogs = await Blog.find({
        _id: { $ne: blogId },
        status: 'published',
        isPublic: true,
        $or: [
          { category: blog.category },
          { tags: { $in: blog.tags } },
          { author: blog.author }
        ],
        $or: [
          { publishedAt: { $lte: new Date() } },
          { publishedAt: null }
        ]
      })
        .populate('author', 'name email avatar')
        .sort({ publishedAt: -1 })
        .limit(limit);

      return relatedBlogs;
    } catch (error) {
      logger.error('Get related blogs error:', error);
      throw error;
    }
  }

  // Get blog categories with counts
  async getCategoriesWithCounts() {
    try {
      const categories = await Blog.aggregate([
        { $match: { status: 'published', isPublic: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]);

      return categories;
    } catch (error) {
      logger.error('Get categories with counts error:', error);
      throw error;
    }
  }

  // Get popular tags
  async getPopularTags(limit = 20) {
    try {
      const tags = await Blog.aggregate([
        { $match: { status: 'published', isPublic: true } },
        { $unwind: '$tags' },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: limit }
      ]);

      return tags;
    } catch (error) {
      logger.error('Get popular tags error:', error);
      throw error;
    }
  }

  // Get author's blog statistics
  async getAuthorBlogStats(authorId) {
    try {
      const stats = await Blog.aggregate([
        { $match: { author: authorId } },
        {
          $group: {
            _id: null,
            totalBlogs: { $sum: 1 },
            publishedBlogs: {
              $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] }
            },
            draftBlogs: {
              $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] }
            },
            totalViews: { $sum: '$views' },
            totalLikes: { $sum: '$likes' },
            averageReadingTime: { $avg: '$readingTime' }
          }
        }
      ]);

      return stats[0] || {
        totalBlogs: 0,
        publishedBlogs: 0,
        draftBlogs: 0,
        totalViews: 0,
        totalLikes: 0,
        averageReadingTime: 0
      };
    } catch (error) {
      logger.error('Get author blog stats error:', error);
      throw error;
    }
  }

  // Get blog archive by month/year
  async getBlogArchive() {
    try {
      const archive = await Blog.aggregate([
        { $match: { status: 'published', isPublic: true } },
        {
          $group: {
            _id: {
              year: { $year: '$publishedAt' },
              month: { $month: '$publishedAt' }
            },
            count: { $sum: 1 },
            blogs: {
              $push: {
                id: '$_id',
                title: '$title',
                slug: '$slug',
                publishedAt: '$publishedAt'
              }
            }
          }
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } }
      ]);

      return archive;
    } catch (error) {
      logger.error('Get blog archive error:', error);
      throw error;
    }
  }

  // Schedule blog for future publishing
  async scheduleBlog(blogId, scheduledAt) {
    try {
      const blog = await Blog.findById(blogId);
      if (!blog) {
        throw new Error('Blog not found');
      }

      blog.scheduledAt = new Date(scheduledAt);
      blog.status = 'draft';
      await blog.save();

      logger.info(`Blog scheduled: ${blog.title} for ${scheduledAt}`);

      return blog;
    } catch (error) {
      logger.error('Schedule blog error:', error);
      throw error;
    }
  }

  // Publish scheduled blogs
  async publishScheduledBlogs() {
    try {
      const now = new Date();
      const scheduledBlogs = await Blog.find({
        status: 'draft',
        scheduledAt: { $lte: now }
      });

      const publishedBlogs = [];

      for (const blog of scheduledBlogs) {
        blog.status = 'published';
        blog.publishedAt = now;
        blog.scheduledAt = null;
        await blog.save();

        publishedBlogs.push(blog);
        logger.info(`Scheduled blog published: ${blog.title}`);
      }

      return publishedBlogs;
    } catch (error) {
      logger.error('Publish scheduled blogs error:', error);
      throw error;
    }
  }

  // Get blog content for SEO
  async getBlogForSEO(slug) {
    try {
      const blog = await Blog.findOne({ 
        slug,
        status: 'published',
        isPublic: true
      })
        .populate('author', 'name')
        .select('title excerpt content seoTitle seoDescription metaKeywords publishedAt author');

      if (!blog) {
        return null;
      }

      return {
        title: blog.seoTitle || blog.title,
        description: blog.seoDescription || blog.excerpt,
        keywords: blog.metaKeywords,
        content: blog.content,
        author: blog.author.name,
        publishedAt: blog.publishedAt,
        url: `/blog/${blog.slug}`
      };
    } catch (error) {
      logger.error('Get blog for SEO error:', error);
      throw error;
    }
  }

  // Get blog reading list for user
  async getReadingList(userId, limit = 10) {
    try {
      // This would typically be based on user's reading history
      // For now, we'll return popular blogs
      const blogs = await Blog.find({
        status: 'published',
        isPublic: true,
        $or: [
          { publishedAt: { $lte: new Date() } },
          { publishedAt: null }
        ]
      })
        .populate('author', 'name email avatar')
        .sort({ views: -1, publishedAt: -1 })
        .limit(limit);

      return blogs;
    } catch (error) {
      logger.error('Get reading list error:', error);
      throw error;
    }
  }
}

module.exports = new BlogService();
