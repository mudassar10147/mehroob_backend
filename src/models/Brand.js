const mongoose = require('mongoose');

const BrandSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Brand name is required'],
    unique: true,
    trim: true,
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  blogDescription: {
    type: String,
    trim: true,
  },
  logo: {
    type: String,
    trim: true,
  },
  bannerImage: {
    type: String,
    trim: true,
  },
  website: {
    type: String,
    trim: true,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
  },
  phone: {
    type: String,
    trim: true,
  },
  address: {
    type: String,
    trim: true,
  },
  socialLinks: {
    facebook: {
      type: String,
      trim: true,
    },
    instagram: {
      type: String,
      trim: true,
    },
    twitter: {
      type: String,
      trim: true,
    },
    youtube: {
      type: String,
      trim: true,
    },
    linkedin: {
      type: String,
      trim: true,
    },
    tiktok: {
      type: String,
      trim: true,
    },
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual for product count
BrandSchema.virtual('productCount', {
  ref: 'Product',
  localField: '_id',
  foreignField: 'brandId',
  count: true,
});

// Generate slug from name before saving
BrandSchema.pre('save', function(next) {
  if (this.isModified('name') && (!this.slug || this.slug === '')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');
  }
  next();
});

// Index for better query performance
// Note: name and slug indexes are automatically created by unique: true
BrandSchema.index({ isActive: 1 });

module.exports = mongoose.model('Brand', BrandSchema);

