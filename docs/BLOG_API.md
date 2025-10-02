# Blog API Documentation

This document describes the blog/article management API endpoints for the scalable Node.js backend application.

## 📝 Overview

The Blog API provides comprehensive functionality for managing blog posts and articles, including:
- Creating, reading, updating, and deleting blog posts
- Publishing and unpublishing functionality
- Category and tag management
- Search and filtering capabilities
- Analytics and statistics
- SEO optimization features

## 🔐 Authentication

Most blog endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## 📊 Blog Categories

Available categories for blog posts:
- `startup-updates` - Weekly/daily startup progress updates
- `product-news` - Product announcements and updates
- `team-insights` - Team stories and insights
- `technology` - Technical articles and tutorials
- `business-growth` - Business strategy and growth
- `announcements` - Important announcements
- `tutorials` - How-to guides and tutorials
- `case-studies` - Success stories and case studies
- `industry-news` - Industry-related news
- `weekly-reports` - Weekly progress reports

## 🌐 Public Endpoints (No Authentication Required)

### Get All Published Blogs
```http
GET /api/blog?page=1&limit=10&category=startup-updates&tag=progress&search=weekly&featured=true&pinned=true&sortBy=publishedAt&sortOrder=desc
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `category` (optional): Filter by category
- `tag` (optional): Filter by tag
- `search` (optional): Search in title, content, and excerpt
- `featured` (optional): Filter featured blogs (true/false)
- `pinned` (optional): Filter pinned blogs (true/false)
- `sortBy` (optional): Sort field (publishedAt, createdAt, views, likes)
- `sortOrder` (optional): Sort order (asc, desc)

**Response:**
```json
{
  "success": true,
  "data": {
    "blogs": [
      {
        "id": "blog_id",
        "title": "Weekly Startup Update - Week 1",
        "slug": "weekly-startup-update-week-1",
        "excerpt": "This week we made significant progress on our MVP...",
        "content": "Full blog content here...",
        "featuredImage": "https://example.com/image.jpg",
        "tags": ["startup", "progress", "weekly-update"],
        "category": "startup-updates",
        "status": "published",
        "author": {
          "id": "author_id",
          "name": "John Doe",
          "email": "john@example.com",
          "avatar": "https://example.com/avatar.jpg"
        },
        "publishedAt": "2024-01-01T00:00:00.000Z",
        "readingTime": 5,
        "views": 150,
        "likes": 25,
        "isFeatured": true,
        "isPinned": false,
        "url": "/blog/weekly-startup-update-week-1",
        "formattedPublishedAt": "January 1, 2024",
        "estimatedReadingTime": 5,
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "current": 1,
      "pages": 10,
      "total": 100,
      "limit": 10
    }
  }
}
```

### Get Featured Blogs
```http
GET /api/blog/featured?limit=5
```

### Get Blogs by Category
```http
GET /api/blog/category/startup-updates?page=1&limit=10
```

### Search Blogs
```http
GET /api/blog/search?q=weekly+update&page=1&limit=10
```

### Get Blog by Slug
```http
GET /api/blog/weekly-startup-update-week-1
```

### Get Blog Statistics
```http
GET /api/blog/stats
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalBlogs": 150,
    "publishedBlogs": 120,
    "draftBlogs": 30,
    "totalViews": 15000,
    "totalLikes": 2500,
    "averageReadingTime": 6.5,
    "categoryStats": [
      { "_id": "startup-updates", "count": 45 },
      { "_id": "product-news", "count": 30 }
    ],
    "tagStats": [
      { "_id": "startup", "count": 25 },
      { "_id": "progress", "count": 20 }
    ],
    "authorStats": [
      {
        "_id": "author_id",
        "count": 15,
        "author": {
          "name": "John Doe",
          "email": "john@example.com"
        }
      }
    ]
  }
}
```

## 🔒 Protected Endpoints (Authentication Required)

### Create Blog Post
```http
POST /api/blog
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Weekly Startup Update - Week 2",
  "excerpt": "This week we completed our MVP and started user testing...",
  "content": "Full blog content here...",
  "category": "startup-updates",
  "tags": ["startup", "mvp", "user-testing"],
  "featuredImage": "https://example.com/image.jpg",
  "status": "draft",
  "isFeatured": false,
  "isPinned": false,
  "allowComments": true,
  "isPublic": true,
  "seoTitle": "Weekly Startup Update - Week 2 | Our MVP Journey",
  "seoDescription": "Read about our progress this week as we completed our MVP and started user testing.",
  "metaKeywords": ["startup", "mvp", "user testing", "progress"],
  "scheduledAt": "2024-01-15T09:00:00.000Z"
}
```

### Get My Blogs
```http
GET /api/blog/my-blogs?page=1&limit=10&status=draft
Authorization: Bearer <token>
```

### Get My Blog by ID
```http
GET /api/blog/my-blogs/:id
Authorization: Bearer <token>
```

### Update Blog Post
```http
PUT /api/blog/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Weekly Startup Update - Week 2",
  "excerpt": "Updated excerpt...",
  "content": "Updated content...",
  "tags": ["startup", "mvp", "user-testing", "updated"]
}
```

### Delete Blog Post
```http
DELETE /api/blog/:id
Authorization: Bearer <token>
```

### Publish Blog Post
```http
PUT /api/blog/:id/publish
Authorization: Bearer <token>
```

### Unpublish Blog Post
```http
PUT /api/blog/:id/unpublish
Authorization: Bearer <token>
```

### Like Blog Post
```http
POST /api/blog/:id/like
Authorization: Bearer <token>
```

## 👨‍💼 Admin Endpoints (Admin Authentication Required)

### Get All Blogs (Admin)
```http
GET /api/blog/admin/all?page=1&limit=10&status=all
Authorization: Bearer <admin_token>
```

### Get Blog Statistics (Admin)
```http
GET /api/blog/admin/stats
Authorization: Bearer <admin_token>
```

## 📝 Blog Post Schema

```json
{
  "title": "string (5-200 chars, required)",
  "slug": "string (auto-generated, unique)",
  "excerpt": "string (10-500 chars, required)",
  "content": "string (min 100 chars, required)",
  "featuredImage": "string (URL, optional)",
  "tags": ["string array (optional)"],
  "category": "string (enum, required)",
  "status": "string (draft|published|archived, default: draft)",
  "author": "ObjectId (User, required)",
  "publishedAt": "Date (auto-set when published)",
  "scheduledAt": "Date (optional)",
  "readingTime": "number (auto-calculated, minutes)",
  "views": "number (default: 0)",
  "likes": "number (default: 0)",
  "isFeatured": "boolean (default: false)",
  "isPinned": "boolean (default: false)",
  "seoTitle": "string (max 60 chars, optional)",
  "seoDescription": "string (max 160 chars, optional)",
  "metaKeywords": ["string array (optional)"],
  "allowComments": "boolean (default: true)",
  "isPublic": "boolean (default: true)",
  "lastModifiedBy": "ObjectId (User, optional)"
}
```

## 🔍 Search and Filtering

### Text Search
The API supports full-text search across title, content, and excerpt fields:

```http
GET /api/blog/search?q=startup+progress
```

### Category Filtering
```http
GET /api/blog?category=startup-updates
```

### Tag Filtering
```http
GET /api/blog?tag=progress
```

### Combined Filtering
```http
GET /api/blog?category=startup-updates&tag=progress&featured=true&search=weekly
```

## 📊 Analytics and Statistics

### Blog Statistics
- Total blogs count
- Published vs draft blogs
- Total views and likes
- Average reading time
- Category distribution
- Popular tags
- Author statistics

### Author Statistics
- Total blogs by author
- Published vs draft blogs
- Total views and likes
- Average reading time

## 🚀 Quick Start Examples

### 1. Create a Weekly Update Blog
```bash
curl -X POST http://localhost:3000/api/blog \
  -H "Authorization: Bearer <your_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Weekly Startup Update - Week 1",
    "excerpt": "This week we made significant progress on our MVP development...",
    "content": "This week has been incredibly productive for our startup...",
    "category": "startup-updates",
    "tags": ["startup", "progress", "weekly-update", "mvp"],
    "status": "draft"
  }'
```

### 2. Publish the Blog
```bash
curl -X PUT http://localhost:3000/api/blog/<blog_id>/publish \
  -H "Authorization: Bearer <your_token>"
```

### 3. Get Published Blogs
```bash
curl -X GET "http://localhost:3000/api/blog?category=startup-updates&featured=true"
```

### 4. Search Blogs
```bash
curl -X GET "http://localhost:3000/api/blog/search?q=startup+progress"
```

## 🔒 Authorization Rules

### User Permissions
- Users can create, read, update, and delete their own blog posts
- Users can publish/unpublish their own blog posts
- Users can like any published blog post
- Users can view all published blog posts

### Admin Permissions
- Admins can manage all blog posts
- Admins can view all blog statistics
- Admins can access admin-specific endpoints

## 📈 SEO Features

### Automatic SEO Generation
- Auto-generated slugs from titles
- Reading time calculation
- SEO-friendly URLs

### Manual SEO Control
- Custom SEO titles
- Meta descriptions
- Meta keywords
- Structured data

## 🧪 Testing

### Run Blog Tests
```bash
npm test -- --testPathPattern=blog
```

### Test Coverage
```bash
npm run test:coverage
```

## 📚 Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Title must be between 5 and 200 characters"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "No token, authorization denied"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Access denied. You can only edit your own blog posts."
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Blog post not found"
}
```

## 🔧 Environment Variables

Make sure these are set in your `.env` file:

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/scalable-nodejs-backend
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d
```

## 📝 Best Practices

### For Startup Updates
1. Use consistent titles: "Weekly Startup Update - Week X"
2. Include progress metrics and achievements
3. Tag with relevant keywords
4. Use featured images to make posts engaging
5. Schedule posts for consistent publishing

### For Content Management
1. Write compelling excerpts (10-500 characters)
2. Use proper categories for organization
3. Add relevant tags for discoverability
4. Optimize for SEO with custom titles and descriptions
5. Use featured and pinned flags strategically

### For Engagement
1. Enable comments for community interaction
2. Use like functionality to gauge content popularity
3. Monitor views and engagement metrics
4. Respond to comments and feedback
5. Share on social media platforms

---

🎉 **Your blog system is ready!** You can now create, manage, and publish engaging content for your startup audience.
