# ModernPOS Project Runner Script
# This script helps you run the ModernPOS project

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ModernPOS Project Runner" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if PostgreSQL is accessible
Write-Host "Checking PostgreSQL connection..." -ForegroundColor Yellow

# Prompt for database credentials
Write-Host ""
Write-Host "Please enter your PostgreSQL credentials:" -ForegroundColor Yellow
Write-Host "(Press Enter to use defaults: user=postgres, password=postgres, db=modernpos)" -ForegroundColor Gray
Write-Host ""

$dbUser = Read-Host "Database User [postgres]"
if ([string]::IsNullOrWhiteSpace($dbUser)) { $dbUser = "postgres" }

$dbPassword = Read-Host "Database Password [postgres]" -AsSecureString
$dbPasswordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($dbPassword))
if ([string]::IsNullOrWhiteSpace($dbPasswordPlain)) { $dbPasswordPlain = "postgres" }

$dbName = Read-Host "Database Name [modernpos]"
if ([string]::IsNullOrWhiteSpace($dbName)) { $dbName = "modernpos" }

$dbHost = Read-Host "Database Host [localhost]"
if ([string]::IsNullOrWhiteSpace($dbHost)) { $dbHost = "localhost" }

$dbPort = Read-Host "Database Port [5432]"
if ([string]::IsNullOrWhiteSpace($dbPort)) { $dbPort = "5432" }

# Set environment variables
$env:DB_USER = $dbUser
$env:DB_PASSWORD = $dbPasswordPlain
$env:DB_NAME = $dbName
$env:DB_HOST = $dbHost
$env:DB_PORT = $dbPort
$env:DB_SSLMODE = "disable"

Write-Host ""
Write-Host "Environment variables set:" -ForegroundColor Green
Write-Host "  DB_USER: $dbUser" -ForegroundColor Gray
Write-Host "  DB_PASSWORD: ****" -ForegroundColor Gray
Write-Host "  DB_NAME: $dbName" -ForegroundColor Gray
Write-Host "  DB_HOST: $dbHost" -ForegroundColor Gray
Write-Host "  DB_PORT: $dbPort" -ForegroundColor Gray
Write-Host ""

# Instructions
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Next Steps:" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Make sure PostgreSQL is running" -ForegroundColor White
Write-Host "2. Create the database if it doesn't exist:" -ForegroundColor White
Write-Host "   You can do this in pgAdmin or using psql:" -ForegroundColor Gray
Write-Host "   CREATE DATABASE $dbName;" -ForegroundColor Yellow
Write-Host ""
Write-Host "3. Open a NEW terminal window and run:" -ForegroundColor White
Write-Host "   cd backend" -ForegroundColor Yellow
Write-Host "   `$env:DB_PASSWORD='$dbPasswordPlain'; go run main.go" -ForegroundColor Yellow
Write-Host ""
Write-Host "4. Open ANOTHER terminal window and run:" -ForegroundColor White
Write-Host "   cd frontend" -ForegroundColor Yellow
Write-Host "   npm run dev" -ForegroundColor Yellow
Write-Host ""
Write-Host "The backend will run on: http://localhost:8080" -ForegroundColor Green
Write-Host "The frontend will run on: http://localhost:3000" -ForegroundColor Green
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan








