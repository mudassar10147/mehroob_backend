# Brand API Documentation

## Overview

The Brand API provides endpoints for managing brands in the e-commerce system. Brands represent manufacturers or companies that produce products.

**Base URL**: `/api/brands`

---

## Table of Contents

1. [Authentication](#authentication)
2. [Public Endpoints](#public-endpoints)
   - [Get All Brands](#get-all-brands)
   - [Get Brand by ID](#get-brand-by-id)
   - [Get Brand by Slug](#get-brand-by-slug)
   - [Get Brand Statistics](#get-brand-statistics)
3. [Admin Endpoints](#admin-endpoints)
   - [Create Brand](#create-brand)
   - [Update Brand](#update-brand)
   - [Delete Brand (Soft)](#delete-brand-soft)
   - [Delete Brand (Hard)](#delete-brand-hard)
   - [Restore Brand](#restore-brand)
4. [Data Models](#data-models)
5. [Error Responses](#error-responses)

---

## Authentication

### Public Endpoints
- No authentication required
- Anyone can view brands

### Admin Endpoints
- Requires authentication with JWT token
- Requires admin role
- Include token in header: `Authorization: Bearer <token>`

---

## Public Endpoints

### Get All Brands

Get a paginated list of all brands with optional filters and sorting.

**Endpoint**: `GET /api/brands`

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | integer | No | 1 | Page number |
| limit | integer | No | 20 | Items per page (max: 100) |
| search | string | No | - | Search in brand name and description |
| isActive | boolean | No | - | Filter by active status |
| sortBy | string | No | name | Sort field (name, createdAt, updatedAt) |
| sortOrder | string | No | asc | Sort order (asc, desc) |

**Example Request**:
```bash
GET /api/brands?page=1&limit=10&search=korean&sortBy=name&sortOrder=asc
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "brands": [
      {
        "_id": "65f123abc...",
        "name": "Mediheal",
        "slug": "mediheal",
        "description": "Premium Korean skincare brand",
        "blogDescription": "Mediheal is a leading Korean skincare brand...",
        "logo": "https://example.com/logo.png",
        "bannerImage": "https://example.com/banner.jpg",
        "website": "https://mediheal.com",
        "email": "info@mediheal.com",
        "phone": "+82-123-456-789",
        "address": "Seoul, South Korea",
        "socialLinks": {
          "facebook": "https://facebook.com/mediheal",
          "instagram": "https://instagram.com/mediheal",
          "twitter": "https://twitter.com/mediheal",
          "youtube": "https://youtube.com/mediheal",
          "linkedin": "https://linkedin.com/company/mediheal",
          "tiktok": "https://tiktok.com/@mediheal"
        },
        "addedBy": {
          "_id": "65f456def...",
          "name": "Admin User",
          "email": "admin@example.com"
        },
        "isActive": true,
        "createdAt": "2025-10-11T10:00:00.000Z",
        "updatedAt": "2025-10-11T10:00:00.000Z"
      }
    ],
    "pagination": {
      "current": 1,
      "pages": 5,
      "total": 50,
      "limit": 10
    }
  }
}
```

---

### Get Brand by ID

Get detailed information about a specific brand by its ID.

**Endpoint**: `GET /api/brands/:id`

**URL Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | string | Yes | MongoDB ObjectId of the brand |

**Example Request**:
```bash
GET /api/brands/65f123abc...
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "brand": {
      "_id": "65f123abc...",
      "name": "Mediheal",
      "slug": "mediheal",
      "description": "Premium Korean skincare brand",
      "blogDescription": "Full brand story...",
      "logo": "https://example.com/logo.png",
      "bannerImage": "https://example.com/banner.jpg",
      "website": "https://mediheal.com",
      "email": "info@mediheal.com",
      "phone": "+82-123-456-789",
      "address": "Seoul, South Korea",
      "socialLinks": {
        "facebook": "https://facebook.com/mediheal",
        "instagram": "https://instagram.com/mediheal"
      },
      "addedBy": {
        "_id": "65f456def...",
        "name": "Admin User",
        "email": "admin@example.com"
      },
      "productCount": 45,
      "isActive": true,
      "createdAt": "2025-10-11T10:00:00.000Z",
      "updatedAt": "2025-10-11T10:00:00.000Z"
    }
  }
}
```

**Error Response** (404 Not Found):
```json
{
  "success": false,
  "message": "Brand not found"
}
```

---

### Get Brand by Slug

Get brand information using its URL-friendly slug.

**Endpoint**: `GET /api/brands/slug/:slug`

**URL Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| slug | string | Yes | URL-friendly brand identifier |

**Example Request**:
```bash
GET /api/brands/slug/mediheal
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "brand": {
      "_id": "65f123abc...",
      "name": "Mediheal",
      "slug": "mediheal",
      ...
    }
  }
}
```

---

### Get Brand Statistics

Get overall statistics about brands (public access).

**Endpoint**: `GET /api/brands/stats`

**Example Request**:
```bash
GET /api/brands/stats
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "totalBrands": 50,
    "activeBrands": 45,
    "inactiveBrands": 5,
    "topBrandsByProducts": [
      {
        "_id": "65f123abc...",
        "brandName": "Mediheal",
        "brandSlug": "mediheal",
        "productCount": 45
      },
      {
        "_id": "65f456def...",
        "brandName": "Bioaqua",
        "brandSlug": "bioaqua",
        "productCount": 38
      }
    ]
  }
}
```

---

## Admin Endpoints

### Create Brand

Create a new brand. Requires admin authentication.

**Endpoint**: `POST /api/brands`

**Authentication**: Required (Admin only)

**Request Headers**:
```
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "name": "Mediheal",
  "description": "Premium Korean skincare brand",
  "blogDescription": "Mediheal is a leading Korean skincare brand specializing in sheet masks...",
  "logo": "https://example.com/logo.png",
  "bannerImage": "https://example.com/banner.jpg",
  "website": "https://mediheal.com",
  "email": "info@mediheal.com",
  "phone": "+82-123-456-789",
  "address": "Seoul, South Korea",
  "socialLinks": {
    "facebook": "https://facebook.com/mediheal",
    "instagram": "https://instagram.com/mediheal",
    "twitter": "https://twitter.com/mediheal"
  },
  "isActive": true
}
```

**Required Fields**:
- `name` (string, 2-100 characters)

**Optional Fields**:
- `description` (string, max 500 characters)
- `blogDescription` (string, max 5000 characters)
- `logo` (valid URL)
- `bannerImage` (valid URL)
- `website` (valid URL)
- `email` (valid email)
- `phone` (valid phone format)
- `address` (string, max 500 characters)
- `socialLinks` (object with valid URLs)
- `isActive` (boolean, default: true)

**Success Response** (201 Created):
```json
{
  "success": true,
  "message": "Brand created successfully",
  "data": {
    "brand": {
      "_id": "65f123abc...",
      "name": "Mediheal",
      "slug": "mediheal",
      ...
    }
  }
}
```

**Error Response** (400 Bad Request):
```json
{
  "success": false,
  "message": "Brand with this name already exists"
}
```

**Validation Error** (400 Bad Request):
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "type": "field",
      "value": "",
      "msg": "Brand name is required",
      "path": "name",
      "location": "body"
    }
  ]
}
```

---

### Update Brand

Update an existing brand. Requires admin authentication.

**Endpoint**: `PUT /api/brands/:id`

**Authentication**: Required (Admin only)

**URL Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | string | Yes | MongoDB ObjectId of the brand |

**Request Headers**:
```
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

**Request Body** (all fields optional):
```json
{
  "name": "Mediheal Updated",
  "description": "Updated description",
  "logo": "https://example.com/new-logo.png",
  "isActive": false
}
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Brand updated successfully",
  "data": {
    "brand": {
      "_id": "65f123abc...",
      "name": "Mediheal Updated",
      ...
    }
  }
}
```

**Error Response** (404 Not Found):
```json
{
  "success": false,
  "message": "Brand not found"
}
```

---

### Delete Brand (Soft)

Soft delete a brand by setting `isActive` to false. Requires admin authentication.

**Endpoint**: `DELETE /api/brands/:id`

**Authentication**: Required (Admin only)

**URL Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | string | Yes | MongoDB ObjectId of the brand |

**Request Headers**:
```
Authorization: Bearer <admin_jwt_token>
```

**Example Request**:
```bash
DELETE /api/brands/65f123abc...
Authorization: Bearer <admin_jwt_token>
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Brand deleted successfully"
}
```

**Notes**:
- Soft delete sets `isActive: false`
- Brand data remains in database
- Can be restored using restore endpoint
- Products remain associated

---

### Delete Brand (Hard)

Permanently delete a brand from the database. Requires admin authentication.

**Endpoint**: `DELETE /api/brands/:id/hard`

**Authentication**: Required (Admin only)

**URL Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | string | Yes | MongoDB ObjectId of the brand |

**Request Headers**:
```
Authorization: Bearer <admin_jwt_token>
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Brand permanently deleted"
}
```

**Error Response** (400 Bad Request):
```json
{
  "success": false,
  "message": "Cannot delete brand. It has 45 associated products. Please delete or reassign the products first."
}
```

**Notes**:
- Permanently removes brand from database
- Cannot be restored
- Fails if brand has associated products
- Delete or reassign products before hard delete

---

### Restore Brand

Restore a soft-deleted brand. Requires admin authentication.

**Endpoint**: `PUT /api/brands/:id/restore`

**Authentication**: Required (Admin only)

**URL Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | string | Yes | MongoDB ObjectId of the brand |

**Request Headers**:
```
Authorization: Bearer <admin_jwt_token>
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Brand restored successfully",
  "data": {
    "brand": {
      "_id": "65f123abc...",
      "name": "Mediheal",
      "isActive": true,
      ...
    }
  }
}
```

**Error Response** (400 Bad Request):
```json
{
  "success": false,
  "message": "Brand is already active"
}
```

---

## Data Models

### Brand Object

```typescript
{
  _id: ObjectId,              // MongoDB ID (auto-generated)
  name: string,               // Brand name (required, unique)
  slug: string,               // URL-friendly identifier (auto-generated)
  description?: string,       // Short description (max 500 chars)
  blogDescription?: string,   // Detailed description (max 5000 chars)
  logo?: string,             // Logo URL
  bannerImage?: string,      // Banner image URL
  website?: string,          // Brand website URL
  email?: string,            // Contact email
  phone?: string,            // Contact phone
  address?: string,          // Brand address (max 500 chars)
  socialLinks?: {            // Social media links
    facebook?: string,
    instagram?: string,
    twitter?: string,
    youtube?: string,
    linkedin?: string,
    tiktok?: string
  },
  addedBy: ObjectId,         // Reference to User who created
  isActive: boolean,         // Active status (default: true)
  productCount?: number,     // Virtual field - count of products
  createdAt: Date,           // Auto-generated timestamp
  updatedAt: Date            // Auto-generated timestamp
}
```

---

## Error Responses

### Common Error Codes

| Status Code | Description |
|-------------|-------------|
| 400 | Bad Request - Invalid input or validation error |
| 401 | Unauthorized - Missing or invalid authentication |
| 403 | Forbidden - User doesn't have admin privileges |
| 404 | Not Found - Brand doesn't exist |
| 500 | Internal Server Error - Server-side error |

### Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "errors": [...]  // Optional validation errors array
}
```

---

## Usage Examples

### Example 1: Create a Brand

```javascript
// Request
const response = await fetch('http://localhost:4000/api/brands', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer <admin_token>',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'Mediheal',
    description: 'Korean skincare brand',
    logo: 'https://example.com/logo.png',
    website: 'https://mediheal.com',
    socialLinks: {
      instagram: 'https://instagram.com/mediheal'
    }
  })
});

const data = await response.json();
console.log(data.data.brand._id); // Use this ID for products
```

### Example 2: Get All Active Brands

```javascript
const response = await fetch('http://localhost:4000/api/brands?isActive=true&limit=50');
const data = await response.json();
const brands = data.data.brands;

// Use for dropdown in product form
brands.forEach(brand => {
  console.log(brand._id, brand.name);
});
```

### Example 3: Search Brands

```javascript
const response = await fetch('http://localhost:4000/api/brands?search=korean&page=1');
const data = await response.json();
```

---

## Notes

1. **Slug Generation**: Slugs are automatically generated from brand names. You don't need to provide them.
2. **Unique Names**: Brand names must be unique across the system.
3. **Soft Delete**: Default delete is soft delete (sets `isActive: false`). Use `/hard` endpoint for permanent deletion.
4. **Product Association**: Hard delete will fail if brand has associated products.
5. **Authentication**: All write operations (POST, PUT, DELETE) require admin authentication.
6. **Validation**: All URLs, emails, and phone numbers are validated.
7. **Product Count**: The `productCount` virtual field shows total products for a brand.

---

## Testing

### Test with cURL

```bash
# Get all brands
curl http://localhost:4000/api/brands

# Get brand by ID
curl http://localhost:4000/api/brands/65f123abc...

# Create brand (admin)
curl -X POST http://localhost:4000/api/brands \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Brand",
    "description": "Test description"
  }'

# Update brand (admin)
curl -X PUT http://localhost:4000/api/brands/65f123abc... \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Updated description"
  }'

# Delete brand (admin)
curl -X DELETE http://localhost:4000/api/brands/65f123abc... \
  -H "Authorization: Bearer <admin_token>"
```

---

**API Version**: 1.0.0  
**Last Updated**: October 11, 2025  
**Base URL**: `http://localhost:4000/api/brands`

