# PowerShell setup script for Windows

Write-Host "Setting up Modern POS..." -ForegroundColor Green

# Check if PostgreSQL is installed
Write-Host "Checking PostgreSQL..." -ForegroundColor Yellow
$pgPath = Get-Command psql -ErrorAction SilentlyContinue
if (-not $pgPath) {
    Write-Host "PostgreSQL is not installed or not in PATH. Please install PostgreSQL first." -ForegroundColor Red
    exit 1
}

# Create database if it doesn't exist
Write-Host "Creating database..." -ForegroundColor Yellow
$env:PGPASSWORD = "postgres"
psql -U postgres -c "CREATE DATABASE modernpos;" 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Database may already exist or connection failed. Please check PostgreSQL settings." -ForegroundColor Yellow
}

# Setup backend
Write-Host "Setting up backend..." -ForegroundColor Yellow
Set-Location backend
go mod download
if ($LASTEXITCODE -eq 0) {
    Write-Host "Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "Failed to install backend dependencies. Make sure Go is installed." -ForegroundColor Red
}

# Setup frontend
Write-Host "Setting up frontend..." -ForegroundColor Yellow
Set-Location ../frontend
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "Failed to install frontend dependencies. Make sure Node.js is installed." -ForegroundColor Red
}

Set-Location ..

Write-Host ""
Write-Host "Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "To start the application:" -ForegroundColor Cyan
Write-Host "1. Start PostgreSQL" -ForegroundColor White
Write-Host "2. Run backend: cd backend; go run main.go" -ForegroundColor White
Write-Host "3. Run frontend: cd frontend; npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "Backend will run on http://localhost:8080" -ForegroundColor Yellow
Write-Host "Frontend will run on http://localhost:3000" -ForegroundColor Yellow

