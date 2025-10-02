# Admin API Documentation

This document describes the admin-specific API endpoints for the scalable Node.js backend application.

## 🔐 Admin Authentication

### Admin Login
```http
POST /api/admin/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "Admin123!@#"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Admin login successful",
  "data": {
    "admin": {
      "id": "admin_id",
      "name": "System Administrator",
      "email": "admin@example.com",
      "role": "admin",
      "isEmailVerified": true,
      "lastLogin": "2024-01-01T00:00:00.000Z",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "accessToken": "jwt_access_token",
    "refreshToken": "refresh_token",
    "expiresIn": "7d"
  }
}
```

## 📊 Dashboard Endpoints

### Get Dashboard Statistics
```http
GET /api/admin/dashboard/stats
Authorization: Bearer <admin_access_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalUsers": 150,
    "activeUsers": 140,
    "inactiveUsers": 10,
    "adminUsers": 3,
    "regularUsers": 147,
    "verifiedUsers": 135,
    "unverifiedUsers": 15,
    "recentUsers": 25,
    "usersByRole": [
      { "_id": "user", "count": 147 },
      { "_id": "admin", "count": 3 }
    ],
    "usersByVerification": [
      { "_id": true, "count": 135 },
      { "_id": false, "count": 15 }
    ]
  }
}
```

### Get Admin Profile
```http
GET /api/admin/profile
Authorization: Bearer <admin_access_token>
```

## 👥 User Management

### Get All Users
```http
GET /api/admin/users?page=1&limit=10&search=john&role=user&isActive=true&isVerified=true&sortBy=createdAt&sortOrder=desc
Authorization: Bearer <admin_access_token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `search` (optional): Search in name and email
- `role` (optional): Filter by role (user, admin)
- `isActive` (optional): Filter by active status (true, false)
- `isVerified` (optional): Filter by verification status (true, false)
- `sortBy` (optional): Sort field (default: createdAt)
- `sortOrder` (optional): Sort order (asc, desc)

**Response:**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "user_id",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "user",
        "isActive": true,
        "isEmailVerified": true,
        "lastLogin": "2024-01-01T00:00:00.000Z",
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "current": 1,
      "pages": 15,
      "total": 150,
      "limit": 10
    }
  }
}
```

### Get User Details
```http
GET /api/admin/users/:id
Authorization: Bearer <admin_access_token>
```

### Update User Status
```http
PUT /api/admin/users/:id/status
Authorization: Bearer <admin_access_token>
Content-Type: application/json

{
  "isActive": false
}
```

### Delete User
```http
DELETE /api/admin/users/:id
Authorization: Bearer <admin_access_token>
```

## 👨‍💼 Admin Management

### Create New Admin
```http
POST /api/admin/create-admin
Authorization: Bearer <admin_access_token>
Content-Type: application/json

{
  "name": "New Admin",
  "email": "newadmin@example.com",
  "password": "SecurePassword123!"
}
```

### Admin Logout from All Devices
```http
POST /api/admin/logout-all
Authorization: Bearer <admin_access_token>
```

## 🔒 Security Features

### Admin Authentication Requirements
- All admin endpoints (except login) require valid admin JWT token
- Token must be sent in Authorization header as `Bearer <token>`
- Admin role verification is enforced
- Account status verification (admin must be active)

### Rate Limiting
- Admin login: 5 attempts per minute
- Other admin endpoints: 100 requests per 15 minutes

### Error Responses

#### 401 Unauthorized
```json
{
  "success": false,
  "message": "No token, authorization denied"
}
```

#### 403 Forbidden
```json
{
  "success": false,
  "message": "Access denied. Admin privileges required."
}
```

#### 404 Not Found
```json
{
  "success": false,
  "message": "User not found"
}
```

## 🚀 Quick Start

1. **Seed Admin User:**
   ```bash
   npm run seed:admin
   ```

2. **Login as Admin:**
   ```bash
   curl -X POST http://localhost:3000/api/admin/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@example.com","password":"Admin123!@#"}'
   ```

3. **Access Dashboard:**
   ```bash
   curl -X GET http://localhost:3000/api/admin/dashboard/stats \
     -H "Authorization: Bearer <your_admin_token>"
   ```

## 📝 Default Admin Credentials

After running the seed script, you can login with:

- **Email:** admin@example.com
- **Password:** Admin123!@#

⚠️ **Important:** Change the default password after first login!

## 🔧 Environment Variables

Make sure these are set in your `.env` file:

```env
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-key-here
JWT_REFRESH_EXPIRE=30d

# Database
MONGODB_URI=mongodb://localhost:27017/scalable-nodejs-backend
```

## 🧪 Testing Admin Endpoints

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## 📊 Monitoring

- All admin actions are logged
- Failed login attempts are tracked
- User management actions are audited
- Dashboard provides real-time statistics
