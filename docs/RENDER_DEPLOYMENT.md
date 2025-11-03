# Render.com Deployment Guide

This guide will help you deploy the backend application to Render.com.

## Prerequisites

1. A GitHub account with your code repository
2. A Render.com account (sign up at https://render.com)
3. MongoDB database (you can use Render's MongoDB service or MongoDB Atlas)

## Deployment Steps

### Option 1: Using render.yaml (Recommended)

1. **Push your code to GitHub**
   - Make sure your repository is pushed to GitHub
   - The `render.yaml` file is already configured in the root directory

2. **Create a new Web Service on Render**
   - Log in to Render.com dashboard
   - Click "New +" → "Blueprint"
   - Connect your GitHub repository
   - Render will automatically detect the `render.yaml` file
   - Review the configuration and click "Apply"

3. **Set Environment Variables**
   - In the Render dashboard, go to your service → Environment
   - Set the following required environment variables:
     - `MONGODB_URI` - Your MongoDB connection string
     - `JWT_SECRET` - A strong random secret for JWT tokens
     - `JWT_REFRESH_SECRET` - A strong random secret for refresh tokens
     - `CORS_ORIGIN` - Your frontend URL(s), comma-separated (e.g., `https://yourfrontend.com,https://www.yourfrontend.com`)

   Optional environment variables:
   - `REDIS_URL` - If using Redis
   - `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` - For email functionality
   - `LOG_LEVEL` - Default: `info`

### Option 2: Manual Web Service Setup

1. **Create a new Web Service**
   - Log in to Render.com dashboard
   - Click "New +" → "Web Service"
   - Connect your GitHub repository

2. **Configure the Service**
   - **Name**: `scalable-nodejs-backend` (or your preferred name)
   - **Environment**: `Node`
   - **Region**: Choose closest to your users
   - **Branch**: `main` (or your default branch)
   - **Root Directory**: Leave empty (or specify if different)
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Choose based on your needs (Free tier available)

3. **Set Environment Variables**
   - Go to Environment tab
   - Add all environment variables as listed in Option 1

### Setting up MongoDB Database

#### Option A: Using Render's MongoDB Service
1. Click "New +" → "MongoDB"
2. Choose a plan (Free tier available)
3. Note the connection string
4. Set the `MONGODB_URI` environment variable in your web service

#### Option B: Using MongoDB Atlas
1. Create an account at https://www.mongodb.com/cloud/atlas
2. Create a cluster (Free tier available)
3. Get the connection string
4. Set the `MONGODB_URI` environment variable in your web service

#### Option C: Using Existing MongoDB
1. Use your existing MongoDB connection string
2. Ensure the database is accessible from Render's IP addresses
3. Set the `MONGODB_URI` environment variable

### Environment Variables Reference

#### Required Variables
| Variable | Description | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://user:pass@cluster.mongodb.net/dbname` |
| `JWT_SECRET` | Secret for JWT tokens | Generate using: `openssl rand -base64 32` |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens | Generate using: `openssl rand -base64 32` |
| `CORS_ORIGIN` | Allowed frontend origins | `https://yourfrontend.com` |

#### Optional Variables
| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Node environment | `production` |
| `HOST` | Server host | `0.0.0.0` (set automatically) |
| `PORT` | Server port | Set automatically by Render |
| `JWT_EXPIRE` | JWT expiration time | `7d` |
| `JWT_REFRESH_EXPIRE` | Refresh token expiration | `30d` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | `900000` (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `100` |
| `LOG_LEVEL` | Logging level | `info` |
| `REDIS_URL` | Redis connection URL | - |
| `SMTP_HOST` | SMTP server host | - |
| `SMTP_PORT` | SMTP server port | `587` |
| `SMTP_USER` | SMTP username | - |
| `SMTP_PASS` | SMTP password | - |

### Generating Secrets

To generate secure secrets for JWT:

```bash
# Generate JWT_SECRET
openssl rand -base64 32

# Generate JWT_REFRESH_SECRET
openssl rand -base64 32
```

Or use Node.js:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Post-Deployment Setup

1. **Run Database Seeds** (if needed)
   - You can use Render's Shell feature to run scripts:
     ```bash
     npm run seed:admin
     npm run seed:blogs
     ```

2. **Test Your API**
   - Your API will be available at: `https://your-service-name.onrender.com`
   - Test health endpoint: `https://your-service-name.onrender.com/health`
   - Test API endpoints: `https://your-service-name.onrender.com/api/...`

3. **Update Frontend CORS**
   - Make sure your frontend's API base URL points to your Render service
   - Update CORS_ORIGIN in Render environment variables with your frontend URL

### Health Check

The application includes a health check endpoint at `/health` that Render uses to monitor service health.

### Automatic Deployments

By default, Render will automatically deploy when you push to your connected branch:
- Every push to the main branch triggers a new deployment
- You can enable manual deployments in the service settings

### Custom Domain (Optional)

1. Go to your service → Settings → Custom Domains
2. Add your domain
3. Update DNS records as instructed by Render
4. SSL certificates are automatically provisioned

### Monitoring and Logs

- **Logs**: Available in real-time in the Render dashboard
- **Metrics**: CPU, Memory, and Network usage visible in the dashboard
- **Alerts**: Configure alerts for service downtime

### Troubleshooting

#### Build Fails
- Check build logs in Render dashboard
- Verify `package.json` has correct scripts
- Ensure Node version is compatible (check `engines` in package.json)

#### Server Won't Start
- Check application logs
- Verify all required environment variables are set
- Check MongoDB connection string is correct
- Verify PORT and HOST are correctly configured

#### Database Connection Issues
- Verify MongoDB URI is correct
- Check if MongoDB allows connections from Render's IPs
- For MongoDB Atlas, ensure your IP whitelist includes `0.0.0.0/0` (all IPs) or Render's IP ranges

#### CORS Errors
- Update `CORS_ORIGIN` environment variable with your frontend URL
- Ensure frontend is using the correct API base URL

### Cost Considerations

- **Free Tier**: Includes 750 hours/month, suitable for development/testing
- **Starter Plan**: $7/month, better performance
- **Standard/Pro Plans**: For production workloads with higher traffic

### Security Best Practices

1. **Never commit `.env` files** - They're already in `.gitignore`
2. **Use strong secrets** - Generate secure JWT secrets
3. **Limit CORS origins** - Only include trusted frontend URLs
4. **Enable rate limiting** - Already configured in the app
5. **Use HTTPS** - Automatically provided by Render
6. **Regular updates** - Keep dependencies updated

### Support

- Render Documentation: https://render.com/docs
- Render Support: Available in dashboard
- Application Issues: Check logs and GitHub issues

---

## Quick Start Checklist

- [ ] Push code to GitHub
- [ ] Create Render account
- [ ] Create MongoDB database (Render or Atlas)
- [ ] Create Web Service on Render
- [ ] Set all required environment variables
- [ ] Wait for deployment to complete
- [ ] Test health endpoint
- [ ] Update frontend with new API URL
- [ ] Run database seeds if needed
- [ ] Test full API functionality

---

**Deployment URL Format**: `https://your-service-name.onrender.com`

**API Endpoints**: `https://your-service-name.onrender.com/api/...`

