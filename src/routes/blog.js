const express = require('express');
const blogController = require('../controllers/blogController');
const { auth, authorize } = require('../middleware/auth');
const { adminAuth } = require('../middleware/adminAuth');
const {
  validateBlogCreation,
  validateBlogUpdate,
  validateSearch,
} = require('../middleware/blogValidation');

const router = express.Router();

// Public routes (no authentication required)
router.get('/', blogController.getAllBlogs);
router.get('/featured', blogController.getFeaturedBlogs);
router.get('/category/:category', blogController.getBlogsByCategory);
router.get('/search', validateSearch, blogController.searchBlogs);
router.get('/stats', blogController.getBlogStats);

// Protected routes (require authentication)
router.use(auth);

// User-specific blog routes
router.post('/', validateBlogCreation, blogController.createBlog);
router.get('/my-blogs', blogController.getMyBlogs); // Will show user's own blogs
router.get('/my-blogs/:id', blogController.getBlogById);
router.put('/:id', validateBlogUpdate, blogController.updateBlog);
router.delete('/:id', blogController.deleteBlog);
router.put('/:id/publish', blogController.publishBlog);
router.put('/:id/unpublish', blogController.unpublishBlog);
router.post('/:id/like', blogController.likeBlog);

// Admin-only routes
router.use(adminAuth);

// Admin can manage all blogs
router.get('/admin/all', blogController.getAllBlogs);
router.get('/admin/stats', blogController.getBlogStats);

// Public slug route (must be last to avoid conflicts)
router.get('/:slug', blogController.getBlogBySlug);

module.exports = router;
