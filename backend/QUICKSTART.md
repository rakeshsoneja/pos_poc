# Quick Start Guide

## Setting Database Credentials

The application uses environment variables for database configuration. You can set them in several ways:

### Option 1: Set in PowerShell (Windows) - Current Session Only

```powershell
$env:DB_USER="postgres"
$env:DB_PASSWORD="your_actual_password"
$env:DB_NAME="modernpos"
$env:DB_HOST="localhost"
$env:DB_PORT="5432"
```

Then run:
```powershell
go run main.go
```

### Option 2: Set Inline (Windows PowerShell)

```powershell
$env:DB_PASSWORD="your_actual_password"; go run main.go
```

### Option 3: Set Inline (Linux/Mac)

```bash
DB_PASSWORD=your_actual_password go run main.go
```

### Option 4: Create a .env file (requires additional package)

For production, consider using a package like `godotenv` to load from a `.env` file.

## Default Values

If you don't set environment variables, the app uses these defaults:
- User: `postgres`
- Password: `postgres`
- Database: `modernpos`
- Host: `localhost`
- Port: `5432`

## Troubleshooting

**Error: "password authentication failed"**
- Make sure PostgreSQL is running
- Verify your password is correct
- Check that the user exists in PostgreSQL
- Try connecting with psql: `psql -U postgres -d modernpos`

**Error: "database does not exist"**
- Create the database: `CREATE DATABASE modernpos;`

