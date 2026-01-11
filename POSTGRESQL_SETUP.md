# PostgreSQL Setup Guide for ModernPOS

## If You Forgot Your PostgreSQL Password

### Option 1: Reset Password via pgAdmin (Easiest)

1. **Open pgAdmin**
2. **Right-click on your PostgreSQL server** → **Properties**
3. Go to **Connection** tab
4. You can see or change the password there
5. If you need to reset the master password, you may need to:
   - Stop PostgreSQL service
   - Edit `pg_hba.conf` file (usually in `C:\Program Files\PostgreSQL\[version]\data\`)
   - Change `md5` to `trust` temporarily
   - Restart PostgreSQL
   - Connect without password and reset it
   - Change back to `md5` and restart

### Option 2: Reset Password via Windows Services

1. Open **Services** (Win+R → `services.msc`)
2. Find **postgresql-x64-[version]** service
3. Right-click → **Properties** → **Log On** tab
4. Check what account it's running under
5. You can reset the Windows account password or use that account

### Option 3: Use pgAdmin to Create Database

1. Open **pgAdmin**
2. Connect to your PostgreSQL server (you may need to enter password)
3. Right-click on **Databases** → **Create** → **Database**
4. Name it: `modernpos`
5. Click **Save**

### Option 4: Default PostgreSQL Setup

If PostgreSQL was installed with default settings:
- **Username**: `postgres`
- **Password**: `postgres` (or the password you set during installation)
- **Port**: `5432`
- **Host**: `localhost`

## Create Database Using pgAdmin

1. Open pgAdmin
2. Connect to your PostgreSQL server
3. Expand **Servers** → **PostgreSQL [version]**
4. Right-click on **Databases** → **Create** → **Database**
5. Enter database name: `modernpos`
6. Click **Save**

## Create Database Using SQL Query (in pgAdmin)

1. Open pgAdmin
2. Connect to your PostgreSQL server
3. Right-click on **Databases** → **Query Tool**
4. Run this SQL:
   ```sql
   CREATE DATABASE modernpos;
   ```
5. Click **Execute** (F5)

## Test Connection

After setting up, you can test the connection by running the backend:

```powershell
cd backend
$env:DB_USER="postgres"
$env:DB_PASSWORD="your_password"
$env:DB_NAME="modernpos"
$env:DB_HOST="localhost"
$env:DB_PORT="5432"
go run main.go
```

If you see "Successfully connected to database", you're good to go!








