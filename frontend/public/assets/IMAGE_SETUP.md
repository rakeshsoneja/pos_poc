# Logo Image Setup Instructions

## Step 1: Add Your Logo Image

1. Copy your "Rakesh Store" logo image file
2. Paste it into this folder: `frontend/public/assets/`
3. Rename it to: `rakesh-store-logo.png`

**Supported formats:**
- PNG (recommended)
- JPG/JPEG
- SVG

## Step 2: Verify the File

After adding the image, the file structure should look like:
```
frontend/
  public/
    assets/
      rakesh-store-logo.png  ← Your logo file should be here
      README.md
      IMAGE_SETUP.md
```

## Step 3: Restart the Development Server

1. Stop the frontend server (Ctrl+C)
2. Restart it: `npm run dev`
3. Refresh your browser

## Troubleshooting

If the image still doesn't show:

1. **Check the browser console** (F12) for any errors
2. **Verify the file name** is exactly `rakesh-store-logo.png` (case-sensitive)
3. **Check the file path** - it should be in `frontend/public/assets/`
4. **Try a different format** - if PNG doesn't work, try JPG
5. **Clear browser cache** - Hard refresh with Ctrl+F5

## Alternative: Use a Different Path

If you want to use a different filename or location, update the path in:
- `frontend/src/components/Dashboard.jsx` (line ~90 and ~110)

Change `/assets/rakesh-store-logo.png` to your preferred path.







