# 🚀 Railway Deployment Checklist

## ✅ Backend Code Changes - COMPLETED

All critical backend fixes have been implemented:

### 1. ✅ Security Enhancements
- [x] Helmet.js for security headers
- [x] Express rate limiting (100 req/15min per IP)
- [x] Request body size limits (10MB)
- [x] CORS configuration with environment variables

### 2. ✅ Configuration Updates
- [x] JWT expiry moved to environment variables
- [x] CORS origins configurable via `ALLOWED_ORIGINS`
- [x] Comprehensive `.env.example` created

### 3. ✅ Infrastructure
- [x] Graceful shutdown handler (SIGTERM/SIGINT)
- [x] Railway configuration file (`railway.json`)
- [x] Production-ready Dockerfile
- [x] `.dockerignore` for optimized builds

### 4. ✅ Automated Backups
- [x] GitHub Actions workflow for daily backups
- [x] 30-day backup retention
- [x] Manual trigger option

### 5. ✅ Documentation
- [x] Complete Railway deployment guide
- [x] Environment variable templates
- [x] Backup and restore procedures

---

## 🎯 YOUR NEXT STEPS

### Step 1: Install Dependencies (5 minutes)
```bash
cd backend
npm install
```

### Step 2: Test Locally (10 minutes)
```bash
# Ensure your .env is configured
cp .env.example .env
# Edit .env with your local settings

# Start local database
cd ../db
docker-compose up -d

# Start backend
cd ../backend
npm run dev

# Test health endpoint
curl http://localhost:8080/health
```

### Step 3: Create Railway Account (5 minutes)
1. Go to https://railway.app
2. Sign up with GitHub
3. Verify email

### Step 4: Create Railway Projects (15 minutes)

#### Development Project:
1. Railway Dashboard → "New Project"
2. Name: `laundry-box-dev`
3. Add PostgreSQL service
4. Add GitHub repo (select `develop` branch or `main` for now)
5. Configure environment variables (see `RAILWAY_DEPLOYMENT.md`)

#### Production Project:
1. Railway Dashboard → "New Project"  
2. Name: `laundry-box-prod`
3. Add PostgreSQL service
4. Add GitHub repo (select `main` branch)
5. Configure environment variables (see `RAILWAY_DEPLOYMENT.md`)

### Step 5: Configure Environment Variables (10 minutes)

For each Railway project, add these variables:

**Critical Variables:**
```env
NODE_ENV=production
JWT_SECRET=<generate with: openssl rand -base64 64>
JWT_EXPIRES_IN=1h
ALLOWED_ORIGINS=https://your-frontend-url.com
```

**Database Variables** (auto-populated by Railway):
```env
DB_HOST=${{Postgres.RAILWAY_PRIVATE_DOMAIN}}
DB_PORT=${{Postgres.PGPORT}}
DB_NAME=${{Postgres.PGDATABASE}}
DB_USER=${{Postgres.PGUSER}}
DB_PASSWORD=${{Postgres.PGPASSWORD}}
```

### Step 6: Push to GitHub (2 minutes)
```bash
git add .
git commit -m "feat: add Railway deployment configurations"
git push origin main
```

Railway will automatically detect and deploy! 🎉

### Step 7: Import Database Schema (5 minutes)

After first deployment:

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link to production project
railway link

# Get database URL
railway variables

# Import schema
psql "<DATABASE_URL>" < db/laundry_box_backup.sql
```

### Step 8: Configure Automated Backups (5 minutes)

1. Go to GitHub → Settings → Secrets and variables → Actions
2. Add secret: `PROD_DATABASE_URL`
   - Value: Get from Railway Dashboard → PostgreSQL → Connect
3. Backup workflow runs automatically daily at 2 AM UTC

### Step 9: Verify Deployment (5 minutes)

```bash
# Test health endpoint
curl https://your-app.up.railway.app/health

# Expected response:
# {"status":"ok"}

# Test login (after creating test user in DB)
curl -X POST https://your-app.up.railway.app/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"YourPassword123!"}'
```

---

## 📋 Pre-Deployment Checklist

Before going live:

- [ ] All dependencies installed locally
- [ ] Backend tested locally and working
- [ ] Railway account created
- [ ] Dev project created on Railway
- [ ] Prod project created on Railway
- [ ] Environment variables configured for both
- [ ] Strong JWT secret generated (not the example one!)
- [ ] CORS origins set to your frontend URLs
- [ ] Database schema imported
- [ ] Health check endpoint tested
- [ ] GitHub Actions backup secret configured
- [ ] Test backup workflow (manual trigger)
- [ ] Documentation reviewed

---

## 🔧 Configuration Files Reference

### Files Modified:
- `backend/src/config/env.ts` - Added JWT expiry and CORS config
- `backend/src/app.ts` - Added security middleware
- `backend/src/server.ts` - Added graceful shutdown
- `backend/src/modules/auth/auth.service.ts` - Use env for JWT expiry
- `backend/package.json` - Security dependencies added

### Files Created:
- `backend/.env.example` - Environment variable template
- `backend/railway.json` - Railway configuration
- `backend/Dockerfile` - Production container image
- `backend/.dockerignore` - Docker build optimization
- `.github/workflows/backup-database.yml` - Automated backups
- `RAILWAY_DEPLOYMENT.md` - Complete deployment guide
- `DEPLOYMENT_CHECKLIST.md` - This file!

---

## 💰 Cost Summary

**Option 1: Dev + Prod (Recommended)**
- Development: $5/month
- Production: $5/month
- **Total: $10/month**

**Option 2: Prod Only (Budget)**
- Production: $5/month
- Dev: Local (Docker - FREE)
- **Total: $5/month**

**Backups**: FREE (GitHub Actions)

---

## 📚 Documentation

- **Full Deployment Guide**: `RAILWAY_DEPLOYMENT.md`
- **Environment Variables**: `backend/.env.example`
- **API Documentation**: `backend/README.md`

---

## 🆘 Support & Troubleshooting

### Common Issues:

**"Database connection failed"**
- Check environment variables are set
- Verify database service is running
- Check Railway service logs

**"CORS error from frontend"**
- Update `ALLOWED_ORIGINS` to include frontend URL
- Restart backend service

**"Health check failing"**
- Check service logs for errors
- Verify database connectivity
- Ensure port 3000 is not hardcoded anywhere

### Getting Help:
- Railway Docs: https://docs.railway.app
- Railway Discord: https://discord.gg/railway
- Check service logs in Railway dashboard

---

## 🎉 Success Criteria

Your deployment is successful when:

✅ Health endpoint returns `{"status":"ok"}`  
✅ Can login with test user  
✅ CORS working with frontend  
✅ Database queries working  
✅ Automated backup runs successfully  
✅ Graceful shutdown works (check logs when redeploying)

---

**Estimated Total Time: 1-2 hours**

Ready to deploy? Start with Step 1! 🚀
