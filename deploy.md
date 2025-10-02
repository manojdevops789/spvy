# Deployment Guide

This guide will help you deploy your Sophrion Intern Onboarding System to various cloud platforms.

## Prerequisites

1. **MongoDB Atlas Account**
   - Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create a new cluster
   - Get your connection string

2. **Cloudinary Account**
   - Sign up at [Cloudinary](https://cloudinary.com/)
   - Get your cloud name, API key, and API secret

3. **GitHub Repository**
   - Push your code to GitHub

## Deployment Options

### Option 1: Heroku (Recommended for beginners)

#### Step 1: Install Heroku CLI
```bash
# Download from https://devcenter.heroku.com/articles/heroku-cli
# Or use package managers:
# macOS: brew install heroku/brew/heroku
# Windows: Download installer from Heroku website
```

#### Step 2: Login and Create App
```bash
# Login to Heroku
heroku login

# Create a new app
heroku create your-app-name

# Add MongoDB Atlas addon (optional, you can use your own)
heroku addons:create mongolab:sandbox
```

#### Step 3: Set Environment Variables
```bash
# Set your environment variables
heroku config:set MONGODB_URI="your-mongodb-connection-string"
heroku config:set CLOUDINARY_CLOUD_NAME="your-cloud-name"
heroku config:set CLOUDINARY_API_KEY="your-api-key"
heroku config:set CLOUDINARY_API_SECRET="your-api-secret"
heroku config:set JWT_SECRET="your-jwt-secret"
heroku config:set NODE_ENV="production"
```

#### Step 4: Deploy
```bash
# Deploy to Heroku
git push heroku main

# Open your app
heroku open
```

### Option 2: Vercel (Great for frontend + backend)

#### Step 1: Install Vercel CLI
```bash
npm i -g vercel
```

#### Step 2: Login and Deploy
```bash
# Login to Vercel
vercel login

# Deploy
vercel

# Set environment variables in Vercel dashboard
# Go to your project settings > Environment Variables
```

#### Step 3: Environment Variables in Vercel Dashboard
- `MONGODB_URI`: Your MongoDB connection string
- `CLOUDINARY_CLOUD_NAME`: Your Cloudinary cloud name
- `CLOUDINARY_API_KEY`: Your Cloudinary API key
- `CLOUDINARY_API_SECRET`: Your Cloudinary API secret
- `JWT_SECRET`: Your JWT secret key
- `NODE_ENV`: production

### Option 3: Railway (Modern alternative)

#### Step 1: Connect GitHub
1. Go to [Railway](https://railway.app/)
2. Sign up with GitHub
3. Create new project from GitHub repository

#### Step 2: Set Environment Variables
In Railway dashboard, add these environment variables:
- `MONGODB_URI`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `JWT_SECRET`
- `NODE_ENV=production`

#### Step 3: Deploy
Railway will automatically deploy when you push to your main branch.

### Option 4: DigitalOcean App Platform

#### Step 1: Create App
1. Go to [DigitalOcean App Platform](https://cloud.digitalocean.com/apps)
2. Create new app from GitHub repository

#### Step 2: Configure
- **Build Command**: `npm install`
- **Run Command**: `npm start`
- **Environment**: Node.js

#### Step 3: Environment Variables
Add all required environment variables in the app settings.

## Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://user:pass@cluster.mongodb.net/db` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `your-cloud-name` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `123456789012345` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `your-secret-key` |
| `JWT_SECRET` | JWT signing secret | `your-super-secret-key` |
| `NODE_ENV` | Environment | `production` |
| `PORT` | Server port | `3000` (optional) |
| `FRONTEND_URL` | Frontend URL for CORS | `https://your-domain.com` |

## Post-Deployment Checklist

### 1. Test Your Application
- [ ] Visit your deployed URL
- [ ] Test the onboarding form
- [ ] Upload a file
- [ ] Test admin login
- [ ] Check admin dashboard

### 2. Security Considerations
- [ ] Change default admin credentials
- [ ] Use strong JWT secret
- [ ] Enable HTTPS (most platforms do this automatically)
- [ ] Review CORS settings

### 3. Monitoring
- [ ] Set up error monitoring (Sentry, etc.)
- [ ] Monitor file upload limits
- [ ] Check database performance
- [ ] Monitor API usage

### 4. Backup Strategy
- [ ] Regular database backups
- [ ] File storage backup (Cloudinary handles this)
- [ ] Code repository backup

## Troubleshooting

### Common Issues

#### 1. Database Connection Issues
```bash
# Check your MongoDB URI format
# Should be: mongodb+srv://username:password@cluster.mongodb.net/database
```

#### 2. File Upload Issues
- Check Cloudinary credentials
- Verify file size limits (10MB max)
- Check file type restrictions

#### 3. CORS Issues
- Update `FRONTEND_URL` environment variable
- Check CORS configuration in server.js

#### 4. Authentication Issues
- Verify JWT_SECRET is set
- Check token expiration
- Clear browser localStorage if needed

### Debug Commands

```bash
# Check environment variables
heroku config  # For Heroku
vercel env ls  # For Vercel

# View logs
heroku logs --tail  # For Heroku
vercel logs  # For Vercel
```

## Scaling Considerations

### Database
- Consider MongoDB Atlas M10+ for production
- Set up database indexes for better performance
- Monitor query performance

### File Storage
- Cloudinary automatically handles scaling
- Consider CDN for global performance
- Monitor storage usage

### Application
- Use process managers like PM2 for Node.js
- Consider load balancing for high traffic
- Monitor memory and CPU usage

## Support

If you encounter issues during deployment:

1. Check the platform-specific documentation
2. Review environment variables
3. Check application logs
4. Contact support for your chosen platform

---

**Happy Deploying! 🚀**
