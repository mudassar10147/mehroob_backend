const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  // Core Product Fields
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true,
  },
  sku: {
    type: String,
    unique: true,
    required: [true, 'SKU is required'],
    trim: true,
  },
  brand: {
    type: String,
    trim: true,
  },
  brandId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Brand',
    required: [true, 'Brand is required'],
  },
  // Primary category (for backward compatibility and main display)
  category: {
    type: String,
    trim: true,
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required'],
  },
  
  // Multiple categories support (array)
  categories: [{
    type: String,
    trim: true,
  }],
  categoryIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
  }],
  type: {
    type: String,
    trim: true,
  },

  // Media
  images: [{
    type: String,
    trim: true,
  }],
  thumbnail: {
    type: String,
    trim: true,
  },
  video: {
    type: String,
    trim: true,
  },

  // Descriptions & Details
  shortDescription: {
    type: String,
    trim: true,
    maxlength: [30, 'Short description cannot exceed 30 characters'],
  },
  description: {
    type: String,
    trim: true,
    maxlength: [600, 'Description cannot exceed 100 words (approximately 600 characters)'],
  },
  longDescription: {
    type: String,
    trim: true,
    maxlength: [3000, 'Long description cannot exceed 500 words (approximately 3000 characters)'],
  },
  ingredients: [{
    type: String,
    trim: true,
  }],
  howToUse: {
    type: String,
    trim: true,
  },
  skinType: [{
    type: String,
    enum: ['Oily', 'Dry', 'Combination', 'Sensitive', 'Normal', 'All'],
    trim: true,
  }],
  benefits: [{
    type: String,
    trim: true,
  }],
  countryOfOrigin: {
    type: String,
    trim: true,
  },

  // Pricing & Stock
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: 0,
  },
  discountPrice: {
    type: Number,
    min: 0,
  },
  discountPercent: {
    type: Number,
    min: 0,
    max: 100,
  },
  currency: {
    type: String,
    default: 'PKR',
    enum: ['PKR'],
  },
  stock: {
    type: Number,
    required: [true, 'Stock quantity is required'],
    min: 0,
    default: 0,
  },
  inStock: {
    type: Boolean,
    default: true,
  },
  sold: {
    type: Number,
    default: 0,
    min: 0,
  },

  // Reviews & Ratings
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  totalReviews: {
    type: Number,
    default: 0,
    min: 0,
  },
  reviews: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Review',
  }],

  // SEO & Metadata
  seoTitle: {
    type: String,
    trim: true,
    minlength: [30, 'SEO title should be at least 30 characters'],
    maxlength: [150, 'SEO title should not exceed 150 characters'],
  },
  seoDescription: {
    type: String,
    trim: true,
    minlength: [50, 'SEO description should be at least 50 characters'],
    maxlength: [1000, 'SEO description should not exceed 1000 characters'],
  },
  metaKeywords: [{
    type: String,
    trim: true,
  }],

  // Tags & Filters
  tags: [{
    type: String,
    trim: true,
  }],
  isFeatured: {
    type: Boolean,
    default: false,
  },
  isNewArrival: {
    type: Boolean,
    default: false,
  },
  isBestSeller: {
    type: Boolean,
    default: false,
  },

  // Relations
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },

  // System Fields
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual for final price (considering discount)
ProductSchema.virtual('finalPrice').get(function() {
  return this.discountPrice && this.discountPrice < this.price ? this.discountPrice : this.price;
});

// Virtual for discount percentage calculation
ProductSchema.virtual('calculatedDiscountPercent').get(function() {
  if (this.discountPrice && this.discountPrice < this.price) {
    return Math.round(((this.price - this.discountPrice) / this.price) * 100);
  }
  return 0;
});

// Pre-save hooks
ProductSchema.pre('save', function(next) {
  // Generate slug from name
  if (this.isModified('name') && (!this.slug || this.slug === '')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');
  }

  // Auto-calculate discount price if discount percent is given
  if (this.isModified('discountPercent') && this.discountPercent > 0 && !this.discountPrice) {
    this.discountPrice = this.price - (this.price * this.discountPercent / 100);
  }

  // Auto-calculate discount percent if discount price is given
  if (this.isModified('discountPrice') && this.discountPrice && !this.discountPercent) {
    this.discountPercent = Math.round(((this.price - this.discountPrice) / this.price) * 100);
  }

  // Set inStock based on stock quantity
  this.inStock = this.stock > 0;

  // Set isNewArrival based on creation date (2 months)
  const twoMonthsAgo = new Date();
  twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
  this.isNewArrival = this.createdAt >= twoMonthsAgo;

  next();
});

// Static method to update best sellers (top 4 products by sold units)
ProductSchema.statics.updateBestSellers = async function() {
  // Reset all best sellers
  await this.updateMany({}, { isBestSeller: false });

  // Get top 4 products by sold units
  const topProducts = await this.find({ isActive: true })
    .sort({ sold: -1 })
    .limit(4)
    .select('_id');

  // Set them as best sellers
  const topProductIds = topProducts.map(p => p._id);
  await this.updateMany(
    { _id: { $in: topProductIds } },
    { isBestSeller: true }
  );
};

// Indexes for better query performance
// Note: slug and sku indexes are automatically created by unique: true
ProductSchema.index({ name: 1 });
ProductSchema.index({ brandId: 1 });
ProductSchema.index({ categoryId: 1 }); // Primary category
ProductSchema.index({ categoryIds: 1 }); // Multiple categories array
ProductSchema.index({ price: 1 });
ProductSchema.index({ averageRating: -1 });
ProductSchema.index({ sold: -1 });
ProductSchema.index({ isActive: 1 });
ProductSchema.index({ isFeatured: 1 });
ProductSchema.index({ isNewArrival: 1 });
ProductSchema.index({ isBestSeller: 1 });
ProductSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Product', ProductSchema);