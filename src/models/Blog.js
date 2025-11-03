const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [5, 'Title must be at least 5 characters long'],
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  slug: {
    type: String,
    required: false, // Will be auto-generated
    unique: true,
    lowercase: true,
    trim: true,
  },
  excerpt: {
    type: String,
    required: [true, 'Excerpt is required'],
    trim: true,
    maxlength: [500, 'Excerpt cannot exceed 500 characters'],
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
    minlength: [100, 'Content must be at least 100 characters long'],
  },
  featuredImage: {
    type: String,
    default: null,
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
  }],
  category: {
    type: String,
    required: [true, 'Category is required'],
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
    default: 'startup-updates',
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft',
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  publishedAt: {
    type: Date,
    default: null,
  },
  scheduledAt: {
    type: Date,
    default: null,
  },
  readingTime: {
    type: Number, // in minutes
    default: 0,
  },
  views: {
    type: Number,
    default: 0,
  },
  likes: {
    type: Number,
    default: 0,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  isPinned: {
    type: Boolean,
    default: false,
  },
  seoTitle: {
    type: String,
    trim: true,
    maxlength: [60, 'SEO title cannot exceed 60 characters'],
  },
  seoDescription: {
    type: String,
    trim: true,
    maxlength: [160, 'SEO description cannot exceed 160 characters'],
  },
  metaKeywords: [{
    type: String,
    trim: true,
    lowercase: true,
  }],
  allowComments: {
    type: Boolean,
    default: true,
  },
  isPublic: {
    type: Boolean,
    default: true,
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Indexes for better query performance
// Note: slug index is automatically created by unique: true
blogSchema.index({ status: 1 });
blogSchema.index({ category: 1 });
blogSchema.index({ author: 1 });
blogSchema.index({ publishedAt: -1 });
blogSchema.index({ isFeatured: 1, publishedAt: -1 });
blogSchema.index({ tags: 1 });
blogSchema.index({ title: 'text', content: 'text', excerpt: 'text' });

// Virtual for blog URL
blogSchema.virtual('url').get(function() {
  return `/blog/${this.slug}`;
});

// Virtual for formatted published date
blogSchema.virtual('formattedPublishedAt').get(function() {
  if (!this.publishedAt) return null;
  return this.publishedAt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
});

// Virtual for reading time calculation
blogSchema.virtual('estimatedReadingTime').get(function() {
  if (this.readingTime > 0) return this.readingTime;
  
  const wordsPerMinute = 200;
  const wordCount = this.content.split(/\s+/).length;
  return Math.ceil(wordCount / wordsPerMinute);
});

// Pre-save middleware to generate slug
blogSchema.pre('save', function(next) {
  if (this.isModified('title') && (!this.slug || this.slug === '')) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');
  }
  
  // Calculate reading time if content is modified
  if (this.isModified('content')) {
    const wordsPerMinute = 200;
    const wordCount = this.content.split(/\s+/).length;
    this.readingTime = Math.ceil(wordCount / wordsPerMinute);
  }
  
  // Set publishedAt when status changes to published
  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  
  next();
});

// Static method to find published blogs
blogSchema.statics.findPublished = function() {
  return this.find({ 
    status: 'published',
    isPublic: true,
    $or: [
      { publishedAt: { $lte: new Date() } },
      { publishedAt: null }
    ]
  }).sort({ publishedAt: -1, createdAt: -1 });
};

// Static method to find featured blogs
blogSchema.statics.findFeatured = function() {
  return this.find({ 
    status: 'published',
    isPublic: true,
    isFeatured: true,
    $or: [
      { publishedAt: { $lte: new Date() } },
      { publishedAt: null }
    ]
  }).sort({ publishedAt: -1, createdAt: -1 });
};

// Static method to find blogs by category
blogSchema.statics.findByCategory = function(category) {
  return this.find({ 
    status: 'published',
    isPublic: true,
    category,
    $or: [
      { publishedAt: { $lte: new Date() } },
      { publishedAt: null }
    ]
  }).sort({ publishedAt: -1, createdAt: -1 });
};

// Static method to search blogs
blogSchema.statics.searchBlogs = function(searchTerm) {
  return this.find({
    status: 'published',
    isPublic: true,
    $text: { $search: searchTerm },
    $or: [
      { publishedAt: { $lte: new Date() } },
      { publishedAt: null }
    ]
  }).sort({ score: { $meta: 'textScore' }, publishedAt: -1 });
};

// Static method to get blog statistics
blogSchema.statics.getStats = function() {
  return this.aggregate([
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
};

// Instance method to increment views
blogSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save({ validateBeforeSave: false });
};

// Instance method to increment likes
blogSchema.methods.incrementLikes = function() {
  this.likes += 1;
  return this.save({ validateBeforeSave: false });
};

// Instance method to check if user can edit
blogSchema.methods.canEdit = function(userId, userRole) {
  return this.author.toString() === userId.toString() || userRole === 'admin';
};

// Instance method to check if user can delete
blogSchema.methods.canDelete = function(userId, userRole) {
  return this.author.toString() === userId.toString() || userRole === 'admin';
};

module.exports = mongoose.model('Blog', blogSchema);
