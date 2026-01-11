# Deploy Modern POS on Render - Step by Step Guide

This guide will walk you through deploying your Modern POS application on Render.

## Prerequisites

- GitHub account
- Render account (sign up at https://render.com - free tier available)

---

## Step 1: Push Code to GitHub

If you haven't already:

```bash
git init
git add .
git commit -m "Initial commit - Ready for Render deployment"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

---

## Step 2: Deploy PostgreSQL Database

1. Go to https://dashboard.render.com
2. Click **"New +"** → **"PostgreSQL"**
3. Configure:
   - **Name**: `modernpos-db` (or any name you prefer)
   - **Database**: `modernpos`
   - **User**: `modernpos` (or leave default)
   - **Region**: Choose closest to you
   - **Plan**: Free (for testing) or Starter ($7/month)
4. Click **"Create Database"**
5. Wait for database to be provisioned (1-2 minutes)
6. Once ready, click on the database
7. Go to **"Connections"** tab
8. Copy the **"Internal Database URL"** - you'll need this for the backend

**Note the connection details:**
- Host (from Internal Database URL)
- Port (usually 5432)
- Database name
- Username
- Password

---

## Step 3: Deploy Backend Service

1. In Render dashboard, click **"New +"** → **"Web Service"**
2. Connect your GitHub repository
3. Configure the service:

   **Basic Settings:**
   - **Name**: `modernpos-backend`
   - **Region**: Same as database
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: `Go`
   - **Build Command**: `go build -o modernpos`
   - **Start Command**: `./modernpos`

   **Environment Variables:**
   Click "Add Environment Variable" and add these (use values from your database):
   ```
   DB_USER=<username-from-database-url>
   DB_PASSWORD=<password-from-database-url>
   DB_NAME=modernpos
   DB_HOST=<host-from-database-url>
   DB_PORT=5432
   DB_SSLMODE=require
   ```

   **Important**: Use the **Internal Database URL** values, not the external one.

4. Click **"Create Web Service"**
5. Render will start building and deploying
6. Wait for deployment to complete (2-3 minutes)
7. Once deployed, note the URL (e.g., `https://modernpos-backend.onrender.com`)

---

## Step 4: Update Backend CORS (Important!)

1. Go to your backend service in Render
2. Click **"Environment"** tab
3. Add new environment variable:
   ```
   ALLOWED_ORIGINS=https://your-frontend-url.onrender.com
   ```
   (You'll update this after deploying frontend)

4. Or edit `backend/main.go` directly and add your frontend URL to the `AllowedOrigins` array, then push to GitHub

---

## Step 5: Deploy Frontend Service

1. In Render dashboard, click **"New +"** → **"Static Site"**
2. Connect your GitHub repository
3. Configure:

   **Basic Settings:**
   - **Name**: `modernpos-frontend`
   - **Branch**: `main`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`

   **Environment Variables:**
   Add:
   ```
   VITE_API_URL=https://modernpos-backend.onrender.com
   ```
   (Use your actual backend URL from Step 3)

4. Click **"Create Static Site"**
5. Render will build and deploy your frontend
6. Once deployed, you'll get a URL like `https://modernpos-frontend.onrender.com`

---

## Step 6: Update CORS with Frontend URL

1. Go back to your backend service
2. Click **"Environment"** tab
3. Update `ALLOWED_ORIGINS` to:
   ```
   ALLOWED_ORIGINS=https://modernpos-frontend.onrender.com
   ```
4. Or add it to the array in `backend/main.go` if you prefer
5. Render will automatically redeploy when you update environment variables

---

## Step 7: Test Your Deployment

1. Visit your frontend URL
2. Check browser console (F12) for any errors
3. Test the health endpoint: `https://your-backend-url.onrender.com/health`
4. Try navigating through the app:
   - Dashboard loads
   - Can go to Sales
   - Can view products
   - Can add to cart
   - Can complete a transaction

---

## Troubleshooting

### Backend won't start
- Check build logs in Render dashboard
- Verify all environment variables are set correctly
- Check that database connection string is correct
- Ensure `DB_SSLMODE=require` (not `disable`)

### Frontend can't connect to backend
- Verify `VITE_API_URL` is set correctly in frontend environment
- Check CORS settings in backend
- Check browser console for CORS errors
- Verify backend URL is accessible (test `/health` endpoint)

### Database connection errors
- Use **Internal Database URL** for backend (not external)
- Verify `DB_SSLMODE=require` for production
- Check database is running and accessible
- Verify all database credentials are correct

### Build fails
- Check Node.js version (Render uses Node 18+ by default)
- Check Go version (Render uses Go 1.21+)
- Review build logs for specific errors
- Ensure all dependencies are in `package.json` and `go.mod`

---

## Render Free Tier Limitations

- **Web Services**: Sleep after 15 minutes of inactivity (first request may be slow)
- **Static Sites**: Always on, no sleep
- **PostgreSQL**: Limited to 90 days on free tier, then requires upgrade

**Tip**: For demo purposes, the free tier works great. For production, consider upgrading.

---

## Updating Your Deployment

When you make changes:

1. Push to GitHub:
   ```bash
   git add .
   git commit -m "Your changes"
   git push origin main
   ```

2. Render will automatically detect changes and redeploy
3. Monitor deployment in Render dashboard

---

## Environment Variables Summary

### Backend
```
DB_USER=<from-database>
DB_PASSWORD=<from-database>
DB_NAME=modernpos
DB_HOST=<from-database>
DB_PORT=5432
DB_SSLMODE=require
ALLOWED_ORIGINS=https://your-frontend-url.onrender.com
```

### Frontend
```
VITE_API_URL=https://your-backend-url.onrender.com
```

---

## Your App is Live! 🎉

Once deployed, share your frontend URL with your peers:
`https://modernpos-frontend.onrender.com`

---

## Need Help?

- Check Render logs in dashboard
- Review build logs for errors
- Test API endpoints directly
- Check browser console for frontend errors

