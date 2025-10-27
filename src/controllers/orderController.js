const Order = require('../models/Order');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const ResponseHelper = require('../utils/response');

/**
 * @desc    Place a new order (COD)
 * @route   POST /api/orders
 * @access  Public (Guest checkout - no authentication required)
 */
exports.placeOrder = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod, customerNotes } = req.body;
  const userId = req.user?._id || null; // Optional - null for guest orders

  // Validate that orderItems is not empty (already validated by middleware, but double-check)
  if (!orderItems || orderItems.length === 0) {
    return ResponseHelper.error(res, 'No order items provided', 400);
  }

  // Fetch all products from database to verify they exist and get current prices
  const productIds = orderItems.map(item => item.product);
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  });

  // Check if all products exist
  if (products.length !== orderItems.length) {
    return ResponseHelper.error(res, 'Some products in your cart are no longer available', 400);
  }

  // Create a map for quick product lookup
  const productMap = {};
  products.forEach(product => {
    productMap[product._id.toString()] = product;
  });

  // Validate stock availability and prepare order items with current prices
  const preparedOrderItems = [];
  const stockErrors = [];

  for (const item of orderItems) {
    const product = productMap[item.product.toString()];

    if (!product) {
      stockErrors.push(`Product not found`);
      continue;
    }

    // Check stock availability
    if (product.stock < item.quantity) {
      stockErrors.push(
        `${product.name} - Only ${product.stock} items available (requested: ${item.quantity})`
      );
      continue;
    }

    // Check if product is in stock
    if (!product.inStock) {
      stockErrors.push(`${product.name} is currently out of stock`);
      continue;
    }

    // Prepare order item with current price
    preparedOrderItems.push({
      product: product._id,
      name: product.name,
      quantity: item.quantity,
      price: product.finalPrice, // Use finalPrice virtual (considers discount)
      image: product.thumbnail || (product.images && product.images[0]) || '',
      sku: product.sku,
    });
  }

  // If there are any stock errors, return them
  if (stockErrors.length > 0) {
    return ResponseHelper.error(res, 'Stock availability issues', 400, stockErrors);
  }

  // Calculate prices
  const itemsPrice = preparedOrderItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // Calculate shipping price (you can implement your own logic here)
  // For now, let's use a simple rule: free shipping for orders above 3000 PKR
  const shippingPrice = itemsPrice >= 3000 ? 0 : 150;

  // Calculate tax (if applicable) - For now, 0% tax
  const taxPrice = 0;

  // Calculate total price
  const totalPrice = itemsPrice + shippingPrice + taxPrice;

  // Create the order (with optional user for guest checkout)
  const orderData = {
    orderItems: preparedOrderItems,
    shippingAddress,
    paymentMethod: paymentMethod || 'COD',
    paymentStatus: 'pending',
    itemsPrice: Number(itemsPrice.toFixed(2)),
    shippingPrice: Number(shippingPrice.toFixed(2)),
    taxPrice: Number(taxPrice.toFixed(2)),
    totalPrice: Number(totalPrice.toFixed(2)),
    customerNotes: customerNotes || '',
    orderStatus: 'pending',
  };

  // Add user if logged in, otherwise it's a guest order
  if (userId) {
    orderData.user = userId;
  }

  // Store guest email if provided and user is not logged in
  if (!userId && shippingAddress.email) {
    orderData.guestEmail = shippingAddress.email;
  }

  const order = await Order.create(orderData);

  // Update product stock and sold count
  const bulkOps = preparedOrderItems.map(item => ({
    updateOne: {
      filter: { _id: item.product },
      update: {
        $inc: {
          stock: -item.quantity,
          sold: item.quantity,
        },
      },
    },
  }));

  await Product.bulkWrite(bulkOps);

  // Update best sellers (runs asynchronously in background)
  Product.updateBestSellers().catch(err => {
    console.error('Error updating best sellers:', err);
  });

  // Populate the order with product and user details before sending response
  const populatedOrder = await Order.findById(order._id)
    .populate('user', 'name email') // Will be null for guest orders
    .populate('orderItems.product', 'name slug thumbnail images');

  return ResponseHelper.created(
    res,
    'Order placed successfully',
    {
      order: populatedOrder,
    }
  );
});

/**
 * @desc    Track guest order by order number and email/phone
 * @route   POST /api/orders/track
 * @access  Public
 */
exports.trackGuestOrder = asyncHandler(async (req, res) => {
  const { orderNumber, email, phone } = req.body;

  // Validate input
  if (!orderNumber) {
    return ResponseHelper.error(res, 'Order number is required', 400);
  }

  if (!email && !phone) {
    return ResponseHelper.error(res, 'Email or phone number is required for verification', 400);
  }

  // Find order by order number
  const order = await Order.findOne({ orderNumber })
    .populate('orderItems.product', 'name slug thumbnail images price discountPrice');

  if (!order) {
    return ResponseHelper.notFound(res, 'Order not found. Please check your order number.');
  }

  // Verify the order belongs to the requester
  let isVerified = false;

  // Check email match (case-insensitive)
  if (email) {
    const orderEmail = order.guestEmail || order.shippingAddress.email;
    if (orderEmail && orderEmail.toLowerCase() === email.toLowerCase()) {
      isVerified = true;
    }
  }

  // Check phone match (remove spaces and dashes for comparison)
  if (!isVerified && phone) {
    const normalizePhone = (p) => p.replace(/[\s\-\(\)]/g, '');
    const orderPhone = order.shippingAddress.phone;
    if (orderPhone && normalizePhone(orderPhone) === normalizePhone(phone)) {
      isVerified = true;
    }
  }

  if (!isVerified) {
    return ResponseHelper.error(
      res,
      'Order verification failed. The email or phone number does not match our records.',
      403
    );
  }

  // Return order details (without sensitive user info)
  const orderData = {
    _id: order._id,
    orderNumber: order.orderNumber,
    orderItems: order.orderItems,
    shippingAddress: order.shippingAddress,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    itemsPrice: order.itemsPrice,
    shippingPrice: order.shippingPrice,
    taxPrice: order.taxPrice,
    totalPrice: order.totalPrice,
    orderStatus: order.orderStatus,
    trackingNumber: order.trackingNumber,
    customerNotes: order.customerNotes,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    paidAt: order.paidAt,
    deliveredAt: order.deliveredAt,
    cancelledAt: order.cancelledAt,
  };

  return ResponseHelper.success(res, 'Order found', { order: orderData });
});

/**
 * @desc    Get all orders for the logged-in user
 * @route   GET /api/orders/my-orders
 * @access  Private (authenticated users)
 */
exports.getMyOrders = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const orders = await Order.find({ user: userId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('orderItems.product', 'name slug thumbnail');

  const totalOrders = await Order.countDocuments({ user: userId });
  const totalPages = Math.ceil(totalOrders / limit);

  return ResponseHelper.success(res, 'Orders retrieved successfully', {
    orders,
    pagination: {
      currentPage: page,
      totalPages,
      totalOrders,
      limit,
    },
  });
});

/**
 * @desc    Get single order by ID
 * @route   GET /api/orders/:id
 * @access  Public (with email/phone verification for guests) or Private (for logged-in users)
 */
exports.getOrderById = asyncHandler(async (req, res) => {
  const { email, phone } = req.query;

  const order = await Order.findById(req.params.id)
    .populate('user', 'name email')
    .populate('orderItems.product', 'name slug thumbnail images price discountPrice');

  if (!order) {
    return ResponseHelper.notFound(res, 'Order not found');
  }

  // If user is authenticated, check ownership
  if (req.user) {
    // Logged-in user: verify they own the order or are admin
    if (order.user && order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return ResponseHelper.forbidden(res, 'Not authorized to view this order');
    }
  } else {
    // Guest user: verify with email or phone
    if (!email && !phone) {
      return ResponseHelper.error(
        res,
        'Email or phone number is required for verification',
        401
      );
    }

    let isVerified = false;

    // Check email match
    if (email) {
      const orderEmail = order.guestEmail || order.shippingAddress.email;
      if (orderEmail && orderEmail.toLowerCase() === email.toLowerCase()) {
        isVerified = true;
      }
    }

    // Check phone match
    if (!isVerified && phone) {
      const normalizePhone = (p) => p.replace(/[\s\-\(\)]/g, '');
      const orderPhone = order.shippingAddress.phone;
      if (orderPhone && normalizePhone(orderPhone) === normalizePhone(phone)) {
        isVerified = true;
      }
    }

    if (!isVerified) {
      return ResponseHelper.forbidden(
        res,
        'Order verification failed. The email or phone number does not match our records.'
      );
    }
  }

  return ResponseHelper.success(res, 'Order retrieved successfully', { order });
});

/**
 * @desc    Cancel an order
 * @route   PUT /api/orders/:id/cancel
 * @access  Private (authenticated users)
 */
exports.cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return ResponseHelper.notFound(res, 'Order not found');
  }

  // Check if the order belongs to the logged-in user
  if (order.user.toString() !== req.user._id.toString()) {
    return ResponseHelper.forbidden(res, 'Not authorized to cancel this order');
  }

  // Check if order can be cancelled (only pending and processing orders can be cancelled)
  if (!['pending', 'processing'].includes(order.orderStatus)) {
    return ResponseHelper.error(
      res,
      `Cannot cancel order. Order status is: ${order.orderStatus}`,
      400
    );
  }

  // Update order status
  order.orderStatus = 'cancelled';
  order.cancelledAt = new Date();
  await order.save();

  // Restore product stock
  const bulkOps = order.orderItems.map(item => ({
    updateOne: {
      filter: { _id: item.product },
      update: {
        $inc: {
          stock: item.quantity,
          sold: -item.quantity,
        },
      },
    },
  }));

  await Product.bulkWrite(bulkOps);

  // Update best sellers (runs asynchronously in background)
  Product.updateBestSellers().catch(err => {
    console.error('Error updating best sellers:', err);
  });

  return ResponseHelper.success(res, 'Order cancelled successfully', { order });
});

