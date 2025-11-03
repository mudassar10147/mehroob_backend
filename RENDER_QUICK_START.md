# Render.com Quick Start Guide

## 🚀 Quick Deployment Steps

### 1. Push to GitHub
```bash
git add .
git commit -m "Prepare for Render deployment"
git push origin main
```

### 2. Deploy on Render.com

#### Using Blueprint (Easiest - Recommended)
1. Go to https://render.com
2. Sign up/Login
3. Click **"New +"** → **"Blueprint"**
4. Connect your GitHub repository
5. Render will detect `render.yaml` automatically
6. Review and click **"Apply"**

#### Manual Setup
1. Click **"New +"** → **"Web Service"**
2. Connect GitHub repository
3. Settings:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free (for testing) or Starter ($7/mo)

### 3. Set Required Environment Variables

In Render dashboard → Your Service → Environment:

#### Required:
- `MONGODB_URI` - Your MongoDB connection string
- `JWT_SECRET` - Generate: `openssl rand -base64 32`
- `JWT_REFRESH_SECRET` - Generate: `openssl rand -base64 32`
- `CORS_ORIGIN` - Your frontend URL (e.g., `https://yourfrontend.com`)

#### Optional (with defaults):
- `NODE_ENV` = `production` (auto-set)
- `JWT_EXPIRE` = `7d`
- `JWT_REFRESH_EXPIRE` = `30d`

### 4. Create MongoDB Database

#### Option A: Render MongoDB (Recommended)
1. Click **"New +"** → **"MongoDB"**
2. Choose Free tier
3. Copy connection string → Use as `MONGODB_URI`

#### Option B: MongoDB Atlas
1. Go to https://mongodb.com/cloud/atlas
2. Create free cluster
3. Get connection string → Use as `MONGODB_URI`

### 5. Wait for Deployment

- Build will start automatically
- Watch logs in Render dashboard
- Service will be available at: `https://your-service-name.onrender.com`

### 6. Test Your API

```bash
# Health check
curl https://your-service-name.onrender.com/health

# Should return:
# {
#   "success": true,
#   "message": "Server is running",
#   "timestamp": "...",
#   "environment": "production"
# }
```

### 7. Run Database Seeds (Optional)

If you need initial admin user:
1. Go to Render → Your Service → Shell
2. Run: `npm run seed:admin`

## 📋 Environment Variables Checklist

- [ ] `MONGODB_URI` - MongoDB connection string
- [ ] `JWT_SECRET` - Strong random secret
- [ ] `JWT_REFRESH_SECRET` - Strong random secret
- [ ] `CORS_ORIGIN` - Frontend URL

## 🔗 Your API Endpoints

After deployment, your API will be available at:
- Base URL: `https://your-service-name.onrender.com`
- Health: `https://your-service-name.onrender.com/health`
- Auth: `https://your-service-name.onrender.com/api/auth/...`
- Products: `https://your-service-name.onrender.com/api/products/...`
- Orders: `https://your-service-name.onrender.com/api/orders/...`
- etc.

## 🐛 Troubleshooting

**Build fails?**
- Check logs in Render dashboard
- Verify Node version (needs >= 18.0.0)

**Can't connect to database?**
- Verify `MONGODB_URI` is correct
- For Atlas: Whitelist IP `0.0.0.0/0` or Render's IP ranges

**CORS errors?**
- Set `CORS_ORIGIN` to your frontend URL
- Ensure frontend uses correct API URL

**Service won't start?**
- Check all required env vars are set
- Review application logs

## 📚 Full Documentation

See `docs/RENDER_DEPLOYMENT.md` for complete details.

