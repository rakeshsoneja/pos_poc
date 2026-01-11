#!/bin/bash

echo "Setting up Modern POS..."

# Check if PostgreSQL is running
echo "Checking PostgreSQL..."
if ! command -v psql &> /dev/null; then
    echo "PostgreSQL is not installed. Please install PostgreSQL first."
    exit 1
fi

# Create database if it doesn't exist
echo "Creating database..."
psql -U postgres -c "CREATE DATABASE modernpos;" 2>/dev/null || echo "Database may already exist"

# Setup backend
echo "Setting up backend..."
cd backend
go mod download
echo "Backend dependencies installed"

# Setup frontend
echo "Setting up frontend..."
cd ../frontend
npm install
echo "Frontend dependencies installed"

echo ""
echo "Setup complete!"
echo ""
echo "To start the application:"
echo "1. Start PostgreSQL"
echo "2. Run backend: cd backend && go run main.go"
echo "3. Run frontend: cd frontend && npm run dev"
echo ""
echo "Backend will run on http://localhost:8080"
echo "Frontend will run on http://localhost:3000"

