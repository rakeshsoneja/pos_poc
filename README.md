# Modern POS - Point of Sale System

A modern, responsive Point of Sale (POS) system built with React, Go, and PostgreSQL.

## Features

- **Product Selection Panel**: Browse products by category, search functionality, and product tiles with images
- **Shopping Cart**: Add/remove items, adjust quantities, view subtotal, tax, and total
- **Payment Options**: Large, touch-friendly buttons for Cash, Card, and Hold/Recall payments
- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop devices
- **Modern UI**: Clean, minimal, flat design with bright colors and intuitive interface

## Tech Stack

- **Frontend**: React 18 + Vite
- **Backend**: Go 1.21 + Gorilla Mux
- **Database**: PostgreSQL

## Prerequisites

- Node.js 18+ and npm
- Go 1.21+
- PostgreSQL 12+

## Setup Instructions

### 1. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE modernpos;
```

### 2. Backend Setup

Configure database credentials using environment variables (optional, defaults shown):

**Windows PowerShell:**
```powershell
$env:DB_USER="postgres"
$env:DB_PASSWORD="your_password"
$env:DB_NAME="modernpos"
$env:DB_HOST="localhost"
$env:DB_PORT="5432"
```

**Linux/Mac:**
```bash
export DB_USER=postgres
export DB_PASSWORD=your_password
export DB_NAME=modernpos
export DB_HOST=localhost
export DB_PORT=5432
```

Or set them inline when running:
```bash
cd backend
go mod download
DB_PASSWORD=your_password go run main.go
```

**Default values** (if environment variables are not set):
- DB_USER: `postgres`
- DB_PASSWORD: `postgres`
- DB_NAME: `modernpos`
- DB_HOST: `localhost`
- DB_PORT: `5432`
- DB_SSLMODE: `disable`

The backend server will start on `http://localhost:8080`

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will start on `http://localhost:3000`

## Project Structure

```
ModernPOS/
├── backend/
│   ├── main.go          # Go backend server
│   └── go.mod           # Go dependencies
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── App.jsx      # Main app component
│   │   └── main.jsx     # Entry point
│   ├── package.json     # Node dependencies
│   └── vite.config.js   # Vite configuration
└── README.md
```

## API Endpoints

- `GET /api/categories` - Get all categories
- `GET /api/products` - Get all products
- `GET /api/products/category/{categoryId}` - Get products by category
- `GET /api/products/search?q={query}` - Search products

## Features in Detail

### Product Panel
- Category tabs for filtering
- Real-time search
- Product tiles with images, names, and prices
- Touch-friendly add to cart buttons

### Shopping Cart
- Item list with thumbnails
- Quantity controls (+/-)
- Price per item and subtotal
- Tax calculation (8%)
- Total amount display
- Remove item functionality

### Payment Buttons
- Large, colorful buttons optimized for touchscreens
- Three payment methods: Cash, Card, Hold/Recall
- Disabled state when cart is empty

## Responsive Breakpoints

- **Mobile**: < 768px - Stacked layout
- **Tablet**: 769px - 1024px - Side-by-side with adjusted sizing
- **Desktop**: > 1024px - Full side-by-side layout

## Development

### Backend
- The database schema is automatically created on first run
- Sample data (categories and products) is inserted if tables are empty

### Frontend
- Hot module replacement enabled
- Proxy configured for API calls

## Deployment

For deploying this application to production, see:
- **[QUICK_DEPLOY.md](./QUICK_DEPLOY.md)** - Fastest deployment guide (Railway/Render)
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Comprehensive deployment options

### Quick Start (Railway - Recommended)

1. Push code to GitHub
2. Sign up at https://railway.app
3. Create PostgreSQL database
4. Deploy backend (set root directory to `backend`)
5. Deploy frontend (set root directory to `frontend`, add `VITE_API_URL` env var)
6. Share your live URL!

See [QUICK_DEPLOY.md](./QUICK_DEPLOY.md) for detailed steps.

## License

MIT

