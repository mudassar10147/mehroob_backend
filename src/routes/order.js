const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { validatePlaceOrder } = require('../middleware/orderValidation');
const { auth, optionalAuth } = require('../middleware/auth');

/**
 * @route   POST /api/orders
 * @desc    Place a new order (Guest checkout - no authentication required)
 * @access  Public
 */
router.post('/', validatePlaceOrder, orderController.placeOrder);

/**
 * @route   POST /api/orders/track
 * @desc    Track order by order number and email/phone (Guest order tracking)
 * @access  Public
 */
router.post('/track', orderController.trackGuestOrder);

/**
 * @route   GET /api/orders/my-orders
 * @desc    Get all orders for logged-in user
 * @access  Private (authenticated users)
 */
router.get('/my-orders', auth, orderController.getMyOrders);

/**
 * @route   GET /api/orders/:id
 * @desc    Get single order by ID (with optional guest verification)
 * @access  Public (with email/phone verification for guests)
 */
router.get('/:id', optionalAuth, orderController.getOrderById);

/**
 * @route   PUT /api/orders/:id/cancel
 * @desc    Cancel an order
 * @access  Private (authenticated users)
 */
router.put('/:id/cancel', auth, orderController.cancelOrder);

module.exports = router;

