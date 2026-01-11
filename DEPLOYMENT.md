# Deployment Guide for Modern POS

This guide will help you deploy the Modern POS application for public access.

## Quick Deployment Options

### Option 1: Railway (Recommended - Easiest)
Railway can host both frontend, backend, and database in one place.

### Option 2: Render
Free tier available, good for demos.

### Option 3: Vercel (Frontend) + Railway/Render (Backend)
Separate hosting for frontend and backend.

---

## Option 1: Railway Deployment (Recommended)

### Prerequisites
- GitHub account
- Railway account (sign up at https://railway.app)

### Steps

1. **Push your code to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Deploy Database on Railway**
   - Go to Railway.app
   - Click "New Project"
   - Select "Provision PostgreSQL"
   - Copy the connection string

3. **Deploy Backend**
   - In Railway, click "New Service"
   - Select "GitHub Repo" and choose your repository
   - Select the `backend` folder
   - Add environment variables:
     ```
     DB_USER=<from-postgres-connection>
     DB_PASSWORD=<from-postgres-connection>
     DB_NAME=<from-postgres-connection>
     DB_HOST=<from-postgres-connection>
     DB_PORT=5432
     DB_SSLMODE=require
     ```
   - Railway will auto-detect Go and deploy
   - Note the backend URL (e.g., `https://your-backend.railway.app`)

4. **Deploy Frontend**
   - In Railway, click "New Service"
   - Select "GitHub Repo" and choose your repository
   - Select the `frontend` folder
   - Add environment variable:
     ```
     VITE_API_URL=https://your-backend.railway.app
     ```
   - Railway will auto-detect Node.js and deploy
   - Your app will be live!

---

## Option 2: Render Deployment

### Backend on Render

1. Go to https://render.com
2. Create new "Web Service"
3. Connect your GitHub repo
4. Settings:
   - **Build Command**: `cd backend && go build -o modernpos`
   - **Start Command**: `./modernpos`
   - **Environment**: Go
5. Add environment variables (same as Railway)
6. Deploy

### Frontend on Render

1. Create new "Static Site"
2. Connect your GitHub repo
3. Settings:
   - **Build Command**: `cd frontend && npm install && npm run build`
   - **Publish Directory**: `frontend/dist`
4. Add environment variable:
   ```
   VITE_API_URL=https://your-backend.onrender.com
   ```
5. Deploy

### Database on Render

1. Create new "PostgreSQL" database
2. Copy connection details
3. Use in backend environment variables

---

## Option 3: Vercel (Frontend) + Railway/Render (Backend)

### Frontend on Vercel

1. Go to https://vercel.com
2. Import your GitHub repository
3. Settings:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add environment variable:
   ```
   VITE_API_URL=https://your-backend-url.com
   ```
5. Deploy

### Backend
Follow Option 1 or 2 for backend deployment.

---

## Environment Variables

### Backend (.env or Railway/Render config)
```
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=modernpos
DB_HOST=your-db-host
DB_PORT=5432
DB_SSLMODE=require
```

### Frontend
```
VITE_API_URL=https://your-backend-url.com
```

---

## Production Build

### Frontend
```bash
cd frontend
npm install
npm run build
```

### Backend
```bash
cd backend
go mod download
go build -o modernpos
```

---

## Testing Your Deployment

1. Visit your frontend URL
2. Check browser console for errors
3. Test API endpoints: `https://your-backend-url.com/health`
4. Test creating a transaction

---

## Troubleshooting

### CORS Issues
- Make sure backend CORS allows your frontend domain
- Update `AllowedOrigins` in `backend/main.go`

### Database Connection
- Verify connection string format
- Check SSL mode (use `require` for production)
- Ensure database is publicly accessible

### Build Errors
- Check Node.js version (18+)
- Check Go version (1.21+)
- Review build logs in deployment platform

---

## Security Notes

- Never commit `.env` files
- Use strong database passwords
- Enable HTTPS (most platforms do this automatically)
- Consider adding authentication for production use

