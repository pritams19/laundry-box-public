# 🚂 Railway Deployment Guide

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Initial Setup](#initial-setup)
3. [Environment Configuration](#environment-configuration)
4. [Deployment Process](#deployment-process)
5. [Database Backups](#database-backups)
6. [Monitoring & Troubleshooting](#monitoring--troubleshooting)

---

## Prerequisites

- Railway account (sign up at [railway.app](https://railway.app))
- GitHub account with repository access
- Railway CLI (optional): `npm install -g @railway/cli`

---

## Initial Setup

### Step 1: Create Railway Projects

You'll create **TWO projects** (dev and prod) in your Railway account:

#### **Development Project**

1. Go to [railway.app/new](https://railway.app/new)
2. Click "New Project"
3. Name it: `laundry-box-dev`
4. Click "Add Service" → "Database" → "PostgreSQL"
5. Click "Add Service" → "GitHub Repo" → Select your repository
6. Select branch: `develop` (or `main` for now)

#### **Production Project**

1. Create another new project
2. Name it: `laundry-box-prod`
3. Click "Add Service" → "Database" → "PostgreSQL"
4. Click "Add Service" → "GitHub Repo" → Select your repository
5. Select branch: `main`

---

## Environment Configuration

### Step 2: Configure Environment Variables

For **EACH project** (dev and prod), go to your backend service → Variables:

#### **Development Environment Variables**

```env
NODE_ENV=development
PORT=8080

# Database (Railway auto-connects these)
DB_HOST=${{Postgres.RAILWAY_PRIVATE_DOMAIN}}
DB_PORT=${{Postgres.PGPORT}}
DB_NAME=${{Postgres.PGDATABASE}}
DB_USER=${{Postgres.PGUSER}}
DB_PASSWORD=${{Postgres.PGPASSWORD}}

# JWT Configuration
JWT_SECRET=dev-jwt-secret-change-this-123456
JWT_EXPIRES_IN=24h

# CORS - Add your frontend URLs
ALLOWED_ORIGINS=https://your-dev-frontend.up.railway.app,http://localhost:3000

# Optional
BCRYPT_SALT_ROUNDS=10
```

#### **Production Environment Variables**

```env
NODE_ENV=production
PORT=8080

# Database (Railway auto-connects these)
DB_HOST=${{Postgres.RAILWAY_PRIVATE_DOMAIN}}
DB_PORT=${{Postgres.PGPORT}}
DB_NAME=${{Postgres.PGDATABASE}}
DB_USER=${{Postgres.PGUSER}}
DB_PASSWORD=${{Postgres.PGPASSWORD}}

# JWT Configuration
# 🔐 CRITICAL: Generate a strong secret!
# Run: openssl rand -base64 64
JWT_SECRET=<PASTE_GENERATED_SECRET_HERE>
JWT_EXPIRES_IN=1h

# CORS - Your production domain
ALLOWED_ORIGINS=https://your-production-domain.com

# Optional
BCRYPT_SALT_ROUNDS=12
```

### Step 3: Generate Production JWT Secret

Run this command locally to generate a secure JWT secret:

```bash
openssl rand -base64 64
```

Copy the output and paste it as `JWT_SECRET` in Railway production variables.

---

## Deployment Process

### Step 4: Deploy Backend

Railway will automatically deploy when you push to GitHub!

#### **For Development**:
```bash
git checkout develop
git add .
git commit -m "feat: add deployment configurations"
git push origin develop
```

Railway detects the push and deploys automatically ✨

#### **For Production**:
```bash
git checkout main
git merge develop
git push origin main
```

### Step 5: Import Database Schema

After first deployment, you need to import your database schema:

#### **Option A: Using Railway CLI**

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link to your production project
railway link

# Get database connection string
railway variables

# Import schema
psql "<DATABASE_URL>" < db/laundry_box_backup.sql
```

#### **Option B: Using pgAdmin or any PostgreSQL client**

1. In Railway dashboard, click on PostgreSQL service
2. Click "Connect" → Copy connection details
3. Use your preferred PostgreSQL client to connect
4. Run the SQL from `db/laundry_box_backup.sql`

### Step 6: Verify Deployment

Check health endpoint:
```bash
curl https://your-backend.up.railway.app/health
```

Expected response:
```json
{"status":"ok"}
```

---

## Database Backups

### Step 7: Configure Automated Backups

#### **Setup GitHub Actions Backup** (Recommended - FREE)

1. Go to your GitHub repository
2. Navigate to: Settings → Secrets and variables → Actions
3. Add a new secret:
   - Name: `PROD_DATABASE_URL`
   - Value: Your Railway production database URL
     - Get it from: Railway Dashboard → PostgreSQL → Connect → Copy `DATABASE_URL`

4. The backup workflow is already created at `.github/workflows/backup-database.yml`
5. It will run daily at 2 AM UTC automatically
6. Backups are stored in GitHub Releases

#### **Manual Backup**

To trigger a manual backup:
1. Go to GitHub → Actions → "Backup Production Database"
2. Click "Run workflow"

#### **Restore from Backup**

```bash
# Download backup from GitHub Releases
# Extract the .gz file
gunzip laundrybox_backup_YYYYMMDD_HHMMSS.sql.gz

# Restore to database
psql "<DATABASE_URL>" < laundrybox_backup_YYYYMMDD_HHMMSS.sql
```

---

## Monitoring & Troubleshooting

### View Logs

In Railway dashboard:
1. Click on your backend service
2. Click "Logs" tab
3. See real-time logs

### Common Issues

#### **Issue 1: Database Connection Fails**

**Solution**: Check environment variables are set correctly
```bash
railway variables
```

#### **Issue 2: CORS Errors**

**Solution**: Update `ALLOWED_ORIGINS` to include your frontend URL
```env
ALLOWED_ORIGINS=https://your-frontend.up.railway.app
```

#### **Issue 3: Health Check Fails**

**Solution**: 
- Check logs for startup errors
- Verify database connection
- Ensure `/health` endpoint is accessible

### Health Check

Monitor your service health:
```bash
# Check if service is running
curl https://your-backend.up.railway.app/health

# Check database connectivity (after auth implementation)
# Create a test endpoint or check logs
```

---

## Deployment Checklist

Before going live with production:

- [ ] Environment variables configured
- [ ] Strong JWT secret generated and set
- [ ] CORS origins configured for production domain
- [ ] Database schema imported
- [ ] Test user created (admin account)
- [ ] Health check endpoint working
- [ ] Automated backups configured
- [ ] GitHub Actions workflow tested
- [ ] Restore procedure tested
- [ ] Frontend connected and tested
- [ ] SSL/HTTPS working (Railway provides this automatically)

---

## Cost Management

### Railway Pricing Breakdown

#### **Development Project**: ~$5/month
- Backend service: ~$2.50
- PostgreSQL: ~$2.50

#### **Production Project**: ~$5/month
- Backend service: ~$2.50
- PostgreSQL: ~$2.50

**Total**: ~$10/month for both environments

### Cost Optimization Tips

1. **Use dev environment only when needed**
   - Pause dev project when not in use
   - Railway allows easy pause/resume

2. **Monitor usage**
   - Check Railway dashboard for execution hours
   - 500 hours/month = ~16 hours/day (plenty for low traffic)

3. **Single environment option**
   - If budget is tight, use only production ($5/month)
   - Do development locally with Docker

---

## Support

If you encounter issues:

1. **Check Railway Status**: [status.railway.app](https://status.railway.app)
2. **Railway Docs**: [docs.railway.app](https://docs.railway.app)
3. **Railway Discord**: [discord.gg/railway](https://discord.gg/railway)

---

## Next Steps

After successful deployment:

1. ✅ Connect your frontend to the Railway backend URL
2. ✅ Create initial admin user
3. ✅ Test all API endpoints
4. ✅ Set up monitoring (optional: Sentry, LogRocket)
5. ✅ Configure custom domain (if needed)
6. ✅ Schedule weekly backup verification

---

**🎉 Congratulations! Your LaundryBox backend is now deployed on Railway!**
