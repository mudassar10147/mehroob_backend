# Newsletter API Documentation

This document provides comprehensive API documentation for the newsletter subscription system.

## Table of Contents

- [Overview](#overview)
- [Authentication](#authentication)
- [Public Endpoints](#public-endpoints)
- [Protected Endpoints](#protected-endpoints)
- [Admin Endpoints](#admin-endpoints)
- [Data Models](#data-models)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)
- [Examples](#examples)

## Overview

The Newsletter API allows users to subscribe to your startup's newsletter, manage their preferences, and provides admin functionality for managing subscriptions.

### Base URL
```
http://localhost:3000/api/newsletter
```

### Features
- Email subscription management
- Email verification system
- Subscription preferences
- Admin dashboard for subscription management
- Analytics and reporting
- Bulk operations
- Export functionality

## Authentication

### Public Endpoints
- Newsletter subscription
- Email verification
- Unsubscribe
- Status check
- Preference updates

### Protected Endpoints
- User subscription management (requires authentication)

### Admin Endpoints
- All admin operations (requires admin authentication)

## Public Endpoints

### 1. Subscribe to Newsletter

Subscribe a new email to the newsletter.

**Endpoint:** `POST /api/newsletter/subscribe`

**Request Body:**
```json
{
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "preferences": {
    "frequency": "weekly",
    "categories": ["startup-updates", "product-news"],
    "notifications": {
      "newPosts": true,
      "weeklyDigest": true,
      "productUpdates": true,
      "companyNews": true
    }
  },
  "source": "website",
  "tags": ["vip", "early-adopter"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Successfully subscribed to our newsletter. Please check your email to verify your subscription.",
  "data": {
    "subscription": {
      "_id": "64a1b2c3d4e5f6789abcdef0",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "status": "pending",
      "isVerified": false,
      "preferences": {
        "frequency": "weekly",
        "categories": ["startup-updates", "product-news"],
        "notifications": {
          "newPosts": true,
          "weeklyDigest": true,
          "productUpdates": true,
          "companyNews": true
        }
      },
      "subscribedAt": "2023-07-01T10:00:00.000Z"
    }
  }
}
```

### 2. Verify Email Subscription

Verify email subscription using the token sent via email.

**Endpoint:** `GET /api/newsletter/verify/:token`

**Response:**
```json
{
  "success": true,
  "message": "Email successfully verified! You are now subscribed to our newsletter.",
  "data": {
    "subscription": {
      "_id": "64a1b2c3d4e5f6789abcdef0",
      "email": "user@example.com",
      "status": "subscribed",
      "isVerified": true,
      "verifiedAt": "2023-07-01T10:05:00.000Z"
    }
  }
}
```

### 3. Unsubscribe from Newsletter

Unsubscribe using the unsubscribe token.

**Endpoint:** `GET /api/newsletter/unsubscribe/:token`

**Response:**
```json
{
  "success": true,
  "message": "Successfully unsubscribed from our newsletter. We're sorry to see you go!"
}
```

### 4. Check Subscription Status

Check the status of a subscription by email.

**Endpoint:** `GET /api/newsletter/status/:email`

**Response:**
```json
{
  "success": true,
  "data": {
    "subscription": {
      "_id": "64a1b2c3d4e5f6789abcdef0",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "status": "subscribed",
      "isVerified": true,
      "preferences": {
        "frequency": "weekly",
        "categories": ["startup-updates", "product-news"]
      },
      "subscribedAt": "2023-07-01T10:00:00.000Z"
    }
  }
}
```

### 5. Update Subscription Preferences

Update subscription preferences.

**Endpoint:** `PUT /api/newsletter/preferences/:email`

**Request Body:**
```json
{
  "preferences": {
    "frequency": "daily",
    "categories": ["startup-updates", "technology"],
    "notifications": {
      "newPosts": false,
      "weeklyDigest": true,
      "productUpdates": true,
      "companyNews": false
    }
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Subscription preferences updated successfully",
  "data": {
    "subscription": {
      "_id": "64a1b2c3d4e5f6789abcdef0",
      "email": "user@example.com",
      "preferences": {
        "frequency": "daily",
        "categories": ["startup-updates", "technology"],
        "notifications": {
          "newPosts": false,
          "weeklyDigest": true,
          "productUpdates": true,
          "companyNews": false
        }
      }
    }
  }
}
```

### 6. Resend Verification Email

Resend verification email for pending subscriptions.

**Endpoint:** `POST /api/newsletter/resend-verification`

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Verification email sent successfully"
}
```

## Protected Endpoints

### 1. Get My Subscriptions

Get all subscriptions for the authenticated user.

**Endpoint:** `GET /api/newsletter/my-subscriptions`

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status
- `isVerified` (optional): Filter by verification status

**Response:**
```json
{
  "success": true,
  "data": {
    "subscriptions": [
      {
        "_id": "64a1b2c3d4e5f6789abcdef0",
        "email": "user@example.com",
        "status": "subscribed",
        "isVerified": true,
        "subscribedAt": "2023-07-01T10:00:00.000Z"
      }
    ],
    "pagination": {
      "current": 1,
      "pages": 1,
      "total": 1,
      "limit": 10
    }
  }
}
```

## Admin Endpoints

### 1. Get All Subscriptions

Get all newsletter subscriptions with filtering and pagination.

**Endpoint:** `GET /api/newsletter/admin/subscriptions`

**Headers:**
```
Authorization: Bearer <admin_jwt_token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status (pending, subscribed, unsubscribed, bounced, complained)
- `isVerified` (optional): Filter by verification status (true/false)
- `frequency` (optional): Filter by frequency preference
- `category` (optional): Filter by category preference
- `search` (optional): Search by email, first name, or last name
- `sortBy` (optional): Sort field (default: subscribedAt)
- `sortOrder` (optional): Sort order (asc/desc, default: desc)

**Response:**
```json
{
  "success": true,
  "data": {
    "subscriptions": [
      {
        "_id": "64a1b2c3d4e5f6789abcdef0",
        "email": "user@example.com",
        "firstName": "John",
        "lastName": "Doe",
        "status": "subscribed",
        "isVerified": true,
        "preferences": {
          "frequency": "weekly",
          "categories": ["startup-updates", "product-news"]
        },
        "subscribedAt": "2023-07-01T10:00:00.000Z",
        "emailCount": 5,
        "bounceCount": 0,
        "complaintCount": 0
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

### 2. Get Subscription Statistics

Get comprehensive subscription statistics and analytics.

**Endpoint:** `GET /api/newsletter/admin/stats`

**Response:**
```json
{
  "success": true,
  "data": {
    "totalSubscriptions": 1000,
    "activeSubscriptions": 850,
    "pendingSubscriptions": 50,
    "unsubscribedCount": 80,
    "verifiedSubscriptions": 900,
    "totalEmailsSent": 5000,
    "totalBounces": 25,
    "totalComplaints": 5,
    "trends": [
      {
        "_id": {
          "year": 2023,
          "month": 7,
          "day": 1
        },
        "count": 25,
        "verified": 20
      }
    ],
    "categoryStats": [
      {
        "_id": "startup-updates",
        "count": 600
      },
      {
        "_id": "product-news",
        "count": 400
      }
    ],
    "frequencyStats": [
      {
        "_id": "weekly",
        "count": 700
      },
      {
        "_id": "daily",
        "count": 200
      }
    ]
  }
}
```

### 3. Export Subscribers

Export subscribers to CSV or JSON format.

**Endpoint:** `GET /api/newsletter/admin/export`

**Query Parameters:**
- `format` (optional): Export format (json/csv, default: json)
- `status` (optional): Filter by status (default: subscribed)

**Response (CSV):**
```
Email,First Name,Last Name,Subscribed At,Frequency,Categories
"user@example.com","John","Doe","2023-07-01T10:00:00.000Z","weekly","startup-updates;product-news"
```

**Response (JSON):**
```json
{
  "success": true,
  "data": {
    "subscriptions": [
      {
        "email": "user@example.com",
        "firstName": "John",
        "lastName": "Doe",
        "subscribedAt": "2023-07-01T10:00:00.000Z",
        "preferences": {
          "frequency": "weekly",
          "categories": ["startup-updates", "product-news"]
        }
      }
    ]
  }
}
```

### 4. Delete Subscription

Delete a specific subscription.

**Endpoint:** `DELETE /api/newsletter/admin/subscriptions/:id`

**Response:**
```json
{
  "success": true,
  "message": "Subscription deleted successfully"
}
```

### 5. Bulk Operations

Perform bulk operations on multiple subscriptions.

**Endpoint:** `POST /api/newsletter/admin/bulk-update`

**Request Body:**
```json
{
  "action": "unsubscribe",
  "subscriptionIds": ["64a1b2c3d4e5f6789abcdef0", "64a1b2c3d4e5f6789abcdef1"],
  "data": {
    "preferences": {
      "frequency": "monthly"
    }
  }
}
```

**Available Actions:**
- `unsubscribe`: Unsubscribe selected subscriptions
- `resubscribe`: Resubscribe selected subscriptions
- `updatePreferences`: Update preferences for selected subscriptions

**Response:**
```json
{
  "success": true,
  "message": "Bulk operation completed successfully. 2 subscriptions updated.",
  "data": {
    "modifiedCount": 2
  }
}
```

## Data Models

### NewsletterSubscription

```json
{
  "_id": "ObjectId",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "status": "subscribed",
  "subscriptionSource": "website",
  "preferences": {
    "frequency": "weekly",
    "categories": ["startup-updates", "product-news"],
    "notifications": {
      "newPosts": true,
      "weeklyDigest": true,
      "productUpdates": true,
      "companyNews": true
    }
  },
  "isVerified": true,
  "verifiedAt": "2023-07-01T10:05:00.000Z",
  "emailCount": 5,
  "bounceCount": 0,
  "complaintCount": 0,
  "ipAddress": "192.168.1.1",
  "userAgent": "Mozilla/5.0...",
  "referrer": "https://example.com",
  "tags": ["vip", "early-adopter"],
  "isActive": true,
  "subscribedAt": "2023-07-01T10:00:00.000Z",
  "unsubscribedAt": null,
  "lastActivityAt": "2023-07-01T10:00:00.000Z",
  "createdAt": "2023-07-01T10:00:00.000Z",
  "updatedAt": "2023-07-01T10:00:00.000Z"
}
```

### Status Values

- `pending`: Email not yet verified
- `subscribed`: Active subscription
- `unsubscribed`: User unsubscribed
- `bounced`: Email bounced (too many bounces)
- `complained`: User marked email as spam

### Frequency Values

- `daily`: Daily emails
- `weekly`: Weekly emails
- `monthly`: Monthly emails

### Category Values

- `startup-updates`: Startup progress updates
- `product-news`: Product announcements
- `team-insights`: Team and company culture
- `technology`: Technical deep dives
- `business-growth`: Business and growth insights
- `announcements`: General announcements
- `tutorials`: How-to guides and tutorials
- `case-studies`: Success stories and case studies
- `industry-news`: Industry news and trends
- `weekly-reports`: Weekly summary reports

## Error Handling

### Common Error Responses

**400 Bad Request:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "type": "field",
      "value": "invalid-email",
      "msg": "Please provide a valid email address",
      "path": "email",
      "location": "body"
    }
  ]
}
```

**404 Not Found:**
```json
{
  "success": false,
  "message": "Subscription not found"
}
```

**409 Conflict:**
```json
{
  "success": false,
  "message": "Email is already subscribed to our newsletter"
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "message": "Access denied. No token provided."
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "message": "Access denied. Admin privileges required."
}
```

## Rate Limiting

The API implements rate limiting to prevent abuse:

- **General endpoints**: 100 requests per 15 minutes per IP
- **Subscription endpoints**: 10 requests per 15 minutes per IP
- **Admin endpoints**: 200 requests per 15 minutes per authenticated admin

## Examples

### Complete Subscription Flow

1. **Subscribe:**
```bash
curl -X POST http://localhost:3000/api/newsletter/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "preferences": {
      "frequency": "weekly",
      "categories": ["startup-updates", "product-news"]
    }
  }'
```

2. **Verify Email:**
```bash
curl -X GET http://localhost:3000/api/newsletter/verify/abc123def456
```

3. **Check Status:**
```bash
curl -X GET http://localhost:3000/api/newsletter/status/user@example.com
```

4. **Update Preferences:**
```bash
curl -X PUT http://localhost:3000/api/newsletter/preferences/user@example.com \
  -H "Content-Type: application/json" \
  -d '{
    "preferences": {
      "frequency": "daily",
      "categories": ["startup-updates", "technology"]
    }
  }'
```

5. **Unsubscribe:**
```bash
curl -X GET http://localhost:3000/api/newsletter/unsubscribe/xyz789abc123
```

### Admin Operations

1. **Get All Subscriptions:**
```bash
curl -X GET "http://localhost:3000/api/newsletter/admin/subscriptions?page=1&limit=10&status=subscribed" \
  -H "Authorization: Bearer <admin_token>"
```

2. **Get Statistics:**
```bash
curl -X GET http://localhost:3000/api/newsletter/admin/stats \
  -H "Authorization: Bearer <admin_token>"
```

3. **Export Subscribers:**
```bash
curl -X GET "http://localhost:3000/api/newsletter/admin/export?format=csv" \
  -H "Authorization: Bearer <admin_token>"
```

4. **Bulk Unsubscribe:**
```bash
curl -X POST http://localhost:3000/api/newsletter/admin/bulk-update \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "unsubscribe",
    "subscriptionIds": ["64a1b2c3d4e5f6789abcdef0", "64a1b2c3d4e5f6789abcdef1"]
  }'
```

## Integration Notes

### Frontend Integration

1. **Subscription Form:**
   - Use the `/subscribe` endpoint
   - Handle verification flow
   - Show appropriate success/error messages

2. **Preference Management:**
   - Use the `/preferences/:email` endpoint
   - Allow users to update their preferences
   - Save changes automatically

3. **Admin Dashboard:**
   - Use admin endpoints for subscription management
   - Implement filtering and search
   - Add export functionality

### Email Integration

The system is designed to work with email services like:
- SendGrid
- Mailgun
- AWS SES
- Nodemailer

Email templates should be created for:
- Verification emails
- Welcome emails
- Newsletter content
- Unsubscribe confirmations

### Analytics Integration

The system provides comprehensive analytics that can be integrated with:
- Google Analytics
- Custom dashboards
- Business intelligence tools

## Security Considerations

1. **Email Validation:** Strict email format validation
2. **Rate Limiting:** Prevents abuse and spam
3. **Token Security:** Secure verification and unsubscribe tokens
4. **Data Privacy:** GDPR-compliant data handling
5. **Admin Access:** Role-based access control
6. **Input Validation:** Comprehensive input sanitization

## Support

For technical support or questions about the Newsletter API, please contact the development team or refer to the main project documentation.
