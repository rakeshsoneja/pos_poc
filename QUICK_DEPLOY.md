# Quick Deployment Guide

## 🚀 Option 1: Render (Free Tier Available)

See **[RENDER_DEPLOY.md](./RENDER_DEPLOY.md)** for complete Render deployment guide.

**Quick Steps:**
1. Push code to GitHub
2. Create PostgreSQL database on Render
3. Deploy backend (set root directory to `backend`)
4. Deploy frontend as static site (set root directory to `frontend`)
5. Set environment variables
6. Done!

---

## 🚀 Option 2: Railway (5 minutes)

### Step 1: Prepare Your Code
```bash
# Make sure all files are committed
git add .
git commit -m "Ready for deployment"
git push origin main
```

### Step 2: Deploy on Railway

1. **Sign up at https://railway.app** (use GitHub login)

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Add PostgreSQL Database**
   - Click "+ New"
   - Select "Database" → "PostgreSQL"
   - Wait for it to provision
   - Click on the database
   - Go to "Variables" tab
   - Copy the connection details

4. **Deploy Backend**
   - Click "+ New" → "GitHub Repo"
   - Select your repo
   - In settings, set **Root Directory** to `backend`
   - Go to "Variables" and add:
     ```
     DB_USER=<from-postgres-variables>
     DB_PASSWORD=<from-postgres-variables>
     DB_NAME=<from-postgres-variables>
     DB_HOST=<from-postgres-variables>
     DB_PORT=5432
     DB_SSLMODE=require
     ```
   - Railway will auto-detect Go and deploy
   - Click on the service → "Settings" → "Generate Domain"
   - Copy the URL (e.g., `https://modernpos-backend.railway.app`)

5. **Deploy Frontend**
   - Click "+ New" → "GitHub Repo"
   - Select your repo
   - In settings, set **Root Directory** to `frontend`
   - Go to "Variables" and add:
     ```
     VITE_API_URL=https://your-backend-url.railway.app
     ```
   - Railway will auto-detect Node.js and deploy
   - Click on the service → "Settings" → "Generate Domain"
   - Your app is live! 🎉

### Step 3: Share Your App
- Copy the frontend URL
- Share with your peers!

---

## 🔧 Alternative: Render (Free Tier)

### Backend
1. Go to https://render.com
2. New → Web Service
3. Connect GitHub repo
4. Settings:
   - **Root Directory**: `backend`
   - **Build Command**: `go build -o modernpos`
   - **Start Command**: `./modernpos`
5. Add environment variables (same as Railway)
6. Deploy

### Frontend
1. New → Static Site
2. Connect GitHub repo
3. Settings:
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
4. Add environment variable:
   ```
   VITE_API_URL=https://your-backend.onrender.com
   ```
5. Deploy

### Database
1. New → PostgreSQL
2. Create database
3. Copy connection details to backend env vars

---

## 📝 Important Notes

1. **Update CORS in Backend**
   - Edit `backend/main.go`
   - Update `AllowedOrigins` to include your frontend URL:
   ```go
   AllowedOrigins: []string{
       "http://localhost:3000",
       "http://localhost:5173",
       "https://your-frontend-url.railway.app", // Add this
   },
   ```

2. **Environment Variables**
   - Never commit `.env` files
   - Always set them in your hosting platform

3. **Database**
   - First deployment will auto-create tables
   - Sample data will be inserted automatically

---

## 🐛 Troubleshooting

**Backend not connecting to database?**
- Check environment variables match database credentials
- Verify SSL mode (use `require` for production)

**Frontend can't reach backend?**
- Check `VITE_API_URL` is set correctly
- Verify CORS settings in backend
- Check backend is deployed and running

**Build fails?**
- Check Node.js version (18+)
- Check Go version (1.21+)
- Review build logs in deployment platform

---

## ✅ Testing Checklist

- [ ] Backend health check works: `https://your-backend-url/health`
- [ ] Frontend loads without errors
- [ ] Can view dashboard
- [ ] Can navigate to Sales
- [ ] Can add products to cart
- [ ] Can complete a transaction
- [ ] Transaction appears in Transaction Enquiry

---

## 🎉 You're Done!

Your Modern POS is now live and shareable!

