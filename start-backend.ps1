# Start Backend Server
# Make sure PostgreSQL is running and database is created first!

Write-Host "Starting ModernPOS Backend..." -ForegroundColor Cyan
Write-Host ""

# Set database credentials (modify these if needed)
$env:DB_USER = if ($env:DB_USER) { $env:DB_USER } else { "postgres" }
$env:DB_PASSWORD = if ($env:DB_PASSWORD) { $env:DB_PASSWORD } else { Read-Host "Enter PostgreSQL password" -AsSecureString | ConvertFrom-SecureString -AsPlainText }
$env:DB_NAME = if ($env:DB_NAME) { $env:DB_NAME } else { "modernpos" }
$env:DB_HOST = if ($env:DB_HOST) { $env:DB_HOST } else { "localhost" }
$env:DB_PORT = if ($env:DB_PORT) { $env:DB_PORT } else { "5432" }
$env:DB_SSLMODE = "disable"

Write-Host "Connecting to database..." -ForegroundColor Yellow
Write-Host "  Host: $env:DB_HOST" -ForegroundColor Gray
Write-Host "  Port: $env:DB_PORT" -ForegroundColor Gray
Write-Host "  Database: $env:DB_NAME" -ForegroundColor Gray
Write-Host "  User: $env:DB_USER" -ForegroundColor Gray
Write-Host ""

cd backend
go run main.go








