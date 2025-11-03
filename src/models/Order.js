const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  // User Information (optional - for guest checkout)
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false,
  },
  
  // Guest user info (used when user is not logged in)
  guestEmail: {
    type: String,
    trim: true,
    lowercase: true,
  },
  
  // Order Items
  orderItems: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    image: {
      type: String,
    },
    sku: {
      type: String,
    },
  }],

  // Shipping Address
  shippingAddress: {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    state: {
      type: String,
      trim: true,
    },
    postalCode: {
      type: String,
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      default: 'Pakistan',
      trim: true,
    },
  },

  // Payment Information
  paymentMethod: {
    type: String,
    required: [true, 'Payment method is required'],
    enum: ['COD'],
    default: 'COD',
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending',
  },

  // Pricing
  itemsPrice: {
    type: Number,
    required: true,
    default: 0.0,
    min: 0,
  },
  shippingPrice: {
    type: Number,
    required: true,
    default: 0.0,
    min: 0,
  },
  taxPrice: {
    type: Number,
    required: true,
    default: 0.0,
    min: 0,
  },
  totalPrice: {
    type: Number,
    required: true,
    default: 0.0,
    min: 0,
  },

  // Order Status
  orderStatus: {
    type: String,
    enum: ['pending', 'processing', 'confirmed', 'shipped', 'delivered', 'cancelled'],
    default: 'pending',
  },

  // Tracking
  orderNumber: {
    type: String,
    unique: true,
  },
  trackingNumber: {
    type: String,
  },

  // Notes
  customerNotes: {
    type: String,
    trim: true,
    maxlength: [500, 'Customer notes cannot exceed 500 characters'],
  },
  adminNotes: {
    type: String,
    trim: true,
  },

  // Timestamps
  paidAt: {
    type: Date,
  },
  deliveredAt: {
    type: Date,
  },
  cancelledAt: {
    type: Date,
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

// Generate unique order number before saving
OrderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    // Generate order number: ORD-YYYYMMDD-XXXXX
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(10000 + Math.random() * 90000);
    this.orderNumber = `ORD-${dateStr}-${random}`;
    
    // Check if order number already exists (very rare collision)
    const exists = await this.constructor.findOne({ orderNumber: this.orderNumber });
    if (exists) {
      const random2 = Math.floor(10000 + Math.random() * 90000);
      this.orderNumber = `ORD-${dateStr}-${random2}`;
    }
  }
  next();
});

// Virtual for total items in order
OrderSchema.virtual('totalItems').get(function() {
  return this.orderItems.reduce((total, item) => total + item.quantity, 0);
});

// Indexes for better query performance
// Note: orderNumber index is automatically created by unique: true
OrderSchema.index({ user: 1, createdAt: -1 });
OrderSchema.index({ orderStatus: 1 });
OrderSchema.index({ paymentStatus: 1 });
OrderSchema.index({ createdAt: -1 });

// Static method to get order statistics
OrderSchema.statics.getOrderStats = async function(userId = null) {
  const match = userId ? { user: mongoose.Types.ObjectId(userId) } : {};
  
  const stats = await this.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$orderStatus',
        count: { $sum: 1 },
        totalAmount: { $sum: '$totalPrice' },
      },
    },
  ]);

  return stats;
};

module.exports = mongoose.model('Order', OrderSchema);

