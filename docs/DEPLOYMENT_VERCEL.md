# Deployment Guide - LaundryBox Frontend

This guide covers deploying the LaundryBox frontend to **Vercel** with separate development and production environments.

---

## 📋 Prerequisites

- [x] GitHub repository with your code
- [x] Vercel account (sign up at https://vercel.com)
- [x] Backend deployed on Railway (both dev and prod)
- [x] Backend URLs ready

---

## 🚀 Quick Deploy to Vercel

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. **Go to Vercel Dashboard**
   - Visit https://vercel.com/new
   - Sign in with GitHub

2. **Import Your Repository**
   - Click "Add New..." → "Project"
   - Select your `laundry-box` repository
   - Set **Root Directory** to `frontend-v2`

3. **Configure Build Settings**
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`

4. **Add Environment Variables**
   
   For **Production:**
   ```
   VITE_API_BASE_URL=https://your-backend-production.railway.app
   ```
   
   ✅ Click "Deploy"

5. **Setup Preview Environment (Optional)**
   - Go to Project Settings → Environment Variables
   - Add variable for **Preview** environment:
   ```
   VITE_API_BASE_URL=https://your-backend-dev.railway.app
   ```

---

### Option 2: Deploy via Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy from frontend-v2 directory**
   ```bash
   cd frontend-v2
   vercel
   ```

4. **Follow the prompts:**
   - Set up and deploy? `Y`
   - Which scope? Select your account
   - Link to existing project? `N`
   - Project name? `laundry-box-frontend` (or your choice)
   - In which directory? `./`
   - Override settings? `N`

5. **Set Environment Variables**
   ```bash
   # Production
   vercel env add VITE_API_BASE_URL production
   # Paste your Railway production URL
   
   # Preview (for PR deployments)
   vercel env add VITE_API_BASE_URL preview
   # Paste your Railway dev URL
   ```

6. **Deploy to Production**
   ```bash
   vercel --prod
   ```

---

## 🔧 Environment Variables

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API URL | `https://api.laundrybox.railway.app` |

### Setting Up Environments

**Vercel automatically creates three environments:**

1. **Production** - Your main deployment (main/master branch)
2. **Preview** - PR deployments and branch previews
3. **Development** - Local development (uses `.env.development`)

#### To Configure:

1. Go to Project Settings → Environment Variables
2. Add `VITE_API_BASE_URL` for each environment:
   - **Production:** Your Railway production backend URL
   - **Preview:** Your Railway development/staging backend URL (optional)

---

## 📦 Build Verification

Before deploying, test the production build locally:

```bash
cd frontend-v2

# Build for production
npm run build

# Preview the production build
npm run preview
```

Visit `http://localhost:4173` to test the production build.

---

## 🔄 Continuous Deployment

Vercel automatically deploys when you push to GitHub:

- **Push to `main`** → Deploys to Production
- **Open PR** → Creates Preview deployment with unique URL
- **Push to any branch** → Creates Preview deployment

### Deployment URL Pattern:
- Production: `https://laundry-box-frontend.vercel.app`
- Preview: `https://laundry-box-frontend-git-branch-name.vercel.app`

---

## 🛡️ Security Configuration

The `vercel.json` file includes security headers:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Referrer-Policy: strict-origin-when-cross-origin`
- Asset caching for performance

---

## 🔍 Post-Deployment Checklist

After deploying, verify:

- [ ] Application loads without errors
- [ ] API calls connect to correct backend
- [ ] Authentication works (login/logout)
- [ ] All pages are accessible (no 404s on refresh)
- [ ] Protected routes redirect properly
- [ ] Forms and data operations work
- [ ] Check browser console for errors
- [ ] Test on mobile devices

---

## 🐛 Troubleshooting

### Issue: 404 on Page Refresh
**Solution:** `vercel.json` handles SPA routing. Ensure it's committed to git.

### Issue: API Calls Failing
**Cause:** Wrong `VITE_API_BASE_URL` or CORS issues
**Solution:** 
1. Check environment variables in Vercel dashboard
2. Ensure backend allows your Vercel domain in CORS settings

### Issue: Environment Variables Not Working
**Cause:** Vite only loads env vars prefixed with `VITE_`
**Solution:** All frontend env vars must start with `VITE_`

### Issue: Build Fails
**Common causes:**
- TypeScript errors: Check locally with `npm run build`
- Missing dependencies: Ensure `package-lock.json` is committed
- Node version mismatch: Vercel uses Node 18 by default

### Issue: White Screen After Deploy
**Cause:** Runtime errors or missing assets
**Solution:** 
1. Check browser console
2. Enable Error Boundary (already added)
3. Check Vercel deployment logs

---

## 📊 Monitoring

### View Deployment Logs
1. Go to Vercel Dashboard → Your Project
2. Click on deployment → "View Function Logs"

### Analytics
- Vercel provides built-in Web Analytics
- Enable in Project Settings → Analytics

---

## 🔄 Rollback Deployment

If something goes wrong:

1. Go to Vercel Dashboard → Deployments
2. Find the last working deployment
3. Click "⋯" → "Promote to Production"

---

## 📱 Custom Domain (Optional)

1. Go to Project Settings → Domains
2. Add your domain (e.g., `app.laundrybox.com`)
3. Follow DNS configuration instructions
4. Vercel automatically provisions SSL

---

## 💡 Best Practices

1. **Test locally first:** Always run `npm run build` locally before pushing
2. **Use Preview deployments:** Test changes in preview URLs before merging
3. **Separate environments:** Use different Railway backends for dev/prod
4. **Monitor errors:** Set up error tracking (Sentry) in production
5. **Review logs:** Check Vercel deployment logs for warnings
6. **Update regularly:** Keep dependencies up to date

---

## 🎯 Next Steps

After deployment:
1. Configure custom domain (if applicable)
2. Set up error monitoring (Sentry recommended)
3. Enable Web Analytics in Vercel
4. Configure alerts for deployment failures
5. Document any environment-specific quirks

---

## 📞 Support

- Vercel Docs: https://vercel.com/docs
- Vite Docs: https://vitejs.dev/guide/
- Railway Docs: https://docs.railway.app

---

**Deployed successfully?** 🎉 Your Laundry Box frontend is now live!
