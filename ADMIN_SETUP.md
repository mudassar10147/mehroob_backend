# 🚀 Admin Setup & Authentication Guide

## ✅ Admin User Created Successfully!

Your admin user has been created with the following credentials:

- **Email:** `admin@example.com`
- **Password:** `Admin123!@#`
- **Role:** `admin`

⚠️ **Important:** Change the default password after first login!

## 🔐 Admin API Endpoints

### Authentication
- `POST /api/admin/login` - Admin login
- `GET /api/admin/profile` - Get admin profile
- `POST /api/admin/logout-all` - Logout from all devices

### Dashboard
- `GET /api/admin/dashboard/stats` - Get dashboard statistics

### User Management
- `GET /api/admin/users` - Get all users (with filtering & pagination)
- `GET /api/admin/users/:id` - Get user details
- `PUT /api/admin/users/:id/status` - Update user status (activate/deactivate)
- `DELETE /api/admin/users/:id` - Delete user

### Admin Management
- `POST /api/admin/create-admin` - Create new admin user

## 🧪 Test Admin Login

You can test the admin login using curl:

```bash
# Test admin login
curl -X POST http://localhost:3000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123!@#"
  }'
```

Expected response:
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

## 🎯 Frontend Integration

For your frontend dashboard, you'll need to:

1. **Login Endpoint:** Use `POST /api/admin/login`
2. **Store Token:** Save the `accessToken` from the response
3. **Add Authorization Header:** Include `Authorization: Bearer <token>` in all admin requests
4. **Handle Token Expiry:** Use the refresh token mechanism

### Example Frontend Login Flow

```javascript
// Login function
const adminLogin = async (email, password) => {
  try {
    const response = await fetch('/api/admin/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    
    if (data.success) {
      // Store token in localStorage or secure storage
      localStorage.setItem('adminToken', data.data.accessToken);
      localStorage.setItem('adminRefreshToken', data.data.refreshToken);
      
      // Redirect to dashboard
      window.location.href = '/admin/dashboard';
    } else {
      // Handle login error
      console.error('Login failed:', data.message);
    }
  } catch (error) {
    console.error('Login error:', error);
  }
};

// API call with token
const fetchWithAuth = async (url, options = {}) => {
  const token = localStorage.getItem('adminToken');
  
  return fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
    },
  });
};

// Get dashboard stats
const getDashboardStats = async () => {
  try {
    const response = await fetchWithAuth('/api/admin/dashboard/stats');
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching stats:', error);
  }
};
```

## 🔒 Security Features

### Admin Authentication
- JWT-based authentication with role verification
- Admin-specific middleware that checks for admin role
- Account status verification (admin must be active)
- Secure password hashing with bcrypt

### Rate Limiting
- Admin login: 5 attempts per minute
- Other admin endpoints: 100 requests per 15 minutes

### Token Management
- Access tokens expire in 7 days
- Refresh tokens expire in 30 days
- Logout from all devices functionality

## 📊 Dashboard Data

The dashboard stats endpoint provides:

- Total users count
- Active/inactive users
- Admin/regular users breakdown
- Email verification status
- Recent users (last 7 days)
- Users by role and verification status

## 🚀 Quick Start Commands

```bash
# Install dependencies
npm install

# Seed admin user (already done)
npm run seed:admin

# Start development server
npm run dev

# Run tests
npm test

# Run admin-specific tests
npm test -- --testPathPattern=admin
```

## 🔧 Environment Configuration

Make sure your `.env` file has:

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/scalable-nodejs-backend
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-key-here
JWT_REFRESH_EXPIRE=30d
```

## 📝 Next Steps

1. **Start the server:** `npm run dev`
2. **Test admin login** using the provided credentials
3. **Integrate with your frontend** using the API endpoints
4. **Change the default password** after first login
5. **Create additional admin users** as needed

## 🆘 Troubleshooting

### Common Issues

1. **"No token, authorization denied"**
   - Make sure you're including the Authorization header
   - Check that the token is valid and not expired

2. **"Access denied. Admin privileges required"**
   - Verify the user has admin role
   - Check that the account is active

3. **"Admin account is deactivated"**
   - The admin account has been deactivated
   - Contact system administrator

### Debug Mode

To see detailed logs, set `LOG_LEVEL=debug` in your `.env` file.

## 📚 Full API Documentation

See `docs/ADMIN_API.md` for complete API documentation with all endpoints, request/response examples, and error codes.

---

🎉 **Your admin system is ready!** You can now build your frontend dashboard using these API endpoints.
