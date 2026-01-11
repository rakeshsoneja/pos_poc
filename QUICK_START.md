# Quick Start Guide - ModernPOS

## Prerequisites Check ✅

- ✅ Go 1.21+ installed
- ✅ Node.js 18+ installed  
- ⚠️ PostgreSQL needs to be set up

## Step-by-Step Setup

### Step 1: Set Up PostgreSQL Database

**You mentioned forgetting your pgAdmin password. Here are your options:**

#### Option A: Reset PostgreSQL Password (Recommended)

1. **Find your PostgreSQL data directory** (usually `C:\Program Files\PostgreSQL\[version]\data\`)
2. **Edit `pg_hba.conf`** file:
   - Find line: `host all all 127.0.0.1/32 md5`
   - Temporarily change to: `host all all 127.0.0.1/32 trust`
   - Save the file
3. **Restart PostgreSQL service**:
   ```powershell
   # Open PowerShell as Administrator
   Restart-Service postgresql-x64-[version]
   ```
4. **Connect without password** and reset it:
   ```powershell
   psql -U postgres
   ALTER USER postgres WITH PASSWORD 'your_new_password';
   \q
   ```
5. **Change `pg_hba.conf` back** to `md5` and restart PostgreSQL again

#### Option B: Use pgAdmin (If you can access it)

1. Open pgAdmin
2. If you can't connect, try resetting via Windows Services
3. Create database `modernpos`:
   - Right-click **Databases** → **Create** → **Database**
   - Name: `modernpos`
   - Click **Save**

#### Option C: Use Default Credentials

Try these default credentials:
- **Username**: `postgres`
- **Password**: `postgres` (or password you set during installation)

### Step 2: Create the Database

**Using pgAdmin:**
1. Open pgAdmin
2. Connect to PostgreSQL server
3. Right-click **Databases** → **Create** → **Database**
4. Name: `modernpos`
5. Click **Save**

**Using SQL (in pgAdmin Query Tool):**
```sql
CREATE DATABASE modernpos;
```

### Step 3: Start the Backend Server

Open a **new PowerShell terminal** and run:

```powershell
cd F:\ModernPOS
.\start-backend.ps1
```

Or manually:
```powershell
cd backend
$env:DB_USER="postgres"
$env:DB_PASSWORD="your_password_here"
$env:DB_NAME="modernpos"
$env:DB_HOST="localhost"
$env:DB_PORT="5432"
go run main.go
```

**Expected output:**
```
Connecting to database: host=localhost, dbname=modernpos, user=postgres
Successfully connected to database
Server starting on :8080
```

### Step 4: Start the Frontend Server

Open **another PowerShell terminal** and run:

```powershell
cd F:\ModernPOS
.\start-frontend.ps1
```

Or manually:
```powershell
cd frontend
npm run dev
```

**Expected output:**
```
  VITE v5.0.8  ready in XXX ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

### Step 5: Access the Application

- **Frontend**: Open http://localhost:3000 in your browser
- **Backend API**: http://localhost:8080
- **Health Check**: http://localhost:8080/health

## Troubleshooting

### "password authentication failed"
- Check your PostgreSQL password
- Verify PostgreSQL service is running: `Get-Service postgresql*`
- Try resetting password (see Step 1)

### "database does not exist"
- Create the database using pgAdmin or SQL (see Step 2)

### "connection refused" or "could not connect"
- Make sure PostgreSQL service is running
- Check if port 5432 is available
- Verify host and port settings

### Backend won't start
- Check database credentials are correct
- Ensure PostgreSQL is running
- Verify the `modernpos` database exists

### Frontend can't connect to backend
- Make sure backend is running on port 8080
- Check that CORS is enabled (it should be by default)
- Verify no firewall is blocking the connection

## Need Help?

1. Check `POSTGRESQL_SETUP.md` for detailed PostgreSQL setup
2. Check `README.md` for full documentation
3. Verify all services are running:
   - PostgreSQL service
   - Backend server (port 8080)
   - Frontend server (port 3000)








