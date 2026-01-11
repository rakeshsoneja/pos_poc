#!/bin/bash

echo "=========================================="
echo "Modern POS - Render Deployment Helper"
echo "=========================================="
echo ""
echo "This script helps you prepare for Render deployment."
echo ""

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "⚠️  Git not initialized. Initializing..."
    git init
    echo "✅ Git initialized"
    echo ""
fi

# Check if files are committed
if [ -n "$(git status --porcelain)" ]; then
    echo "⚠️  You have uncommitted changes."
    echo "Please commit your changes before deploying:"
    echo "  git add ."
    echo "  git commit -m 'Ready for Render deployment'"
    echo ""
else
    echo "✅ All changes are committed"
    echo ""
fi

echo "=========================================="
echo "Next Steps:"
echo "=========================================="
echo ""
echo "1. Push to GitHub (if not already):"
echo "   git remote add origin <your-github-repo-url>"
echo "   git push -u origin main"
echo ""
echo "2. Go to https://dashboard.render.com"
echo ""
echo "3. Deploy PostgreSQL database first"
echo ""
echo "4. Deploy Backend service:"
echo "   - Root Directory: backend"
echo "   - Build Command: go build -o modernpos"
echo "   - Start Command: ./modernpos"
echo ""
echo "5. Deploy Frontend as Static Site:"
echo "   - Root Directory: frontend"
echo "   - Build Command: npm install && npm run build"
echo "   - Publish Directory: dist"
echo ""
echo "6. Set environment variables (see RENDER_DEPLOY.md)"
echo ""
echo "For detailed instructions, see RENDER_DEPLOY.md"
echo ""

