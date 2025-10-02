# Scalable Node.js Backend

A production-ready, scalable Node.js backend application built with Express.js, MongoDB, and Redis. This application follows best practices for security, performance, and maintainability.

## 🚀 Features

- **Authentication & Authorization**: JWT-based auth with refresh tokens
- **User Management**: Complete CRUD operations for users
- **Security**: Helmet, CORS, rate limiting, input validation
- **Database**: MongoDB with Mongoose ODM
- **Caching**: Redis integration
- **Logging**: Winston logger with multiple transports
- **Testing**: Jest with unit and integration tests
- **Docker**: Complete containerization setup
- **API Documentation**: Comprehensive API endpoints
- **Error Handling**: Centralized error handling
- **Validation**: Input validation with express-validator
- **Email Service**: Nodemailer integration
- **File Upload**: Multer for file handling

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/           # Configuration files
│   │   ├── database.js   # Database connection
│   │   ├── logger.js     # Winston logger setup
│   │   └── index.js      # Main configuration
│   ├── controllers/      # Route controllers
│   │   ├── authController.js
│   │   └── userController.js
│   ├── middleware/       # Custom middleware
│   │   ├── auth.js       # Authentication middleware
│   │   ├── errorHandler.js
│   │   └── validation.js
│   ├── models/           # Database models
│   │   ├── User.js
│   │   └── RefreshToken.js
│   ├── routes/           # API routes
│   │   ├── auth.js
│   │   └── users.js
│   ├── services/         # Business logic
│   │   └── authService.js
│   ├── utils/            # Utility functions
│   │   ├── asyncHandler.js
│   │   ├── response.js
│   │   └── email.js
│   ├── app.js            # Express app setup
│   └── server.js         # Server startup
├── tests/                # Test files
│   ├── unit/             # Unit tests
│   ├── integration/      # Integration tests
│   └── setup.js          # Test setup
├── docs/                 # Documentation
├── config/               # Additional config files
├── docker-compose.yml    # Docker Compose setup
├── Dockerfile           # Docker configuration
├── nginx.conf           # Nginx configuration
├── jest.config.js       # Jest configuration
├── package.json         # Dependencies and scripts
└── README.md            # This file
```

## 🛠️ Installation

### Prerequisites

- Node.js (v18 or higher)
- MongoDB
- Redis (optional)
- Docker (optional)

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Start MongoDB and Redis**
   ```bash
   # MongoDB
   mongod

   # Redis (optional)
   redis-server
   ```

5. **Run the application**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

### Docker Setup

1. **Using Docker Compose (Recommended)**
   ```bash
   docker-compose up -d
   ```

2. **Using Docker only**
   ```bash
   # Build the image
   docker build -t scalable-nodejs-backend .

   # Run the container
   docker run -p 3000:3000 scalable-nodejs-backend
   ```

## 🔧 Configuration

### Environment Variables

Copy `env.example` to `.env` and configure the following variables:

```env
# Server Configuration
NODE_ENV=development
PORT=3000
HOST=localhost

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/scalable-nodejs-backend
MONGODB_TEST_URI=mongodb://localhost:27017/scalable-nodejs-backend-test

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-key-here
JWT_REFRESH_EXPIRE=30d

# Redis Configuration
REDIS_URL=redis://localhost:6379

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "user"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Refresh Token
```http
POST /api/auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <access-token>
```

### User Management Endpoints

#### Get All Users (Admin)
```http
GET /api/users?page=1&limit=10&search=john
Authorization: Bearer <access-token>
```

#### Get User by ID
```http
GET /api/users/:id
Authorization: Bearer <access-token>
```

#### Update User Profile
```http
PUT /api/users/:id
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "name": "Updated Name",
  "email": "updated@example.com"
}
```

#### Update Password
```http
PUT /api/users/:id/password
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

## 🧪 Testing

### Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Structure

- **Unit Tests**: Test individual functions and methods
- **Integration Tests**: Test API endpoints and database interactions
- **Setup**: Database connection and cleanup for tests

## 🚀 Deployment

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Configure secure JWT secrets
- [ ] Set up MongoDB with authentication
- [ ] Configure Redis for caching
- [ ] Set up SSL certificates
- [ ] Configure reverse proxy (Nginx)
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy

### Docker Deployment

1. **Build production image**
   ```bash
   docker build -t scalable-nodejs-backend:latest .
   ```

2. **Run with Docker Compose**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

## 🔒 Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: API rate limiting
- **Input Validation**: Request validation
- **Password Hashing**: bcrypt with salt
- **JWT Tokens**: Secure authentication
- **Refresh Tokens**: Token rotation
- **SQL Injection Protection**: Mongoose ODM
- **XSS Protection**: Input sanitization

## 📊 Monitoring & Logging

- **Winston Logger**: Structured logging
- **Health Checks**: Application health monitoring
- **Error Tracking**: Centralized error handling
- **Performance Monitoring**: Request timing

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository.

## 🔄 Changelog

### v1.0.0
- Initial release
- Authentication system
- User management
- Docker support
- Testing framework
- API documentation
