# Detailed Setup Guide - LaundryBox

> **📌 Quick Start**: If you're setting up for the first time, follow the [README.md](../README.md) Quick Start guide first. This document is for detailed reference and troubleshooting.

---

This guide provides detailed information about the database setup and configuration.

## Database Credentials

**Configured for this repository:**

- **Container Name**: `laundrybox_public_postgres`
- **Database Name**: `laundrybox_public_db`
- **Username**: `laundrybox_public_user`
- **Password**: `laundrybox_public_pass_2026`
- **Port**: `5433` (different from standard 5432 to avoid conflicts)
- **Docker Volume**: `laundrybox_public_pgdata`

---

## Step-by-Step Setup

### 1. Start the Database

```bash
cd db
docker-compose up -d
```

**Expected output:**
```
✔ Container laundrybox_public_postgres  Started
```

### 2. Verify Database is Running

```bash
docker ps | grep laundrybox_public_postgres
```

Or check Docker Desktop if you have it installed.

### 3. Import the Database Schema

```bash
# From the project root directory
docker exec -i laundrybox_public_postgres psql -U laundrybox_public_user -d laundrybox_public_db < db/laundry_box_backup.sql
```

**Alternative method** (if the above doesn't work):
```bash
# Copy the SQL file into the container
docker cp db/laundry_box_backup.sql laundrybox_public_postgres:/tmp/schema.sql

# Execute it
docker exec -it laundrybox_public_postgres psql -U laundrybox_public_user -d laundrybox_public_db -f /tmp/schema.sql
```

### 4. Verify the Schema

```bash
# Connect to the database
docker exec -it laundrybox_public_postgres psql -U laundrybox_public_user -d laundrybox_public_db

# Once inside psql, run:
\dt          # List all tables
\q           # Quit psql
```

**Expected tables:**
- users
- customers
- item_catalog
- service_catalog
- price_list
- orders
- order_items
- payments
- revoked_tokens
- audit_logs

---

## Starting the Backend

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Verify Environment Variables

Check that `backend/.env` has the correct database credentials (already updated).

### 3. Start the Backend Server

```bash
npm run dev
```

**Expected output:**
```
LaundryBox backend running on port 8080
Database connected successfully
```

### 4. Test the Backend

```bash
# Health check
curl http://localhost:8080/health

# Expected response: {"status":"ok"}
```

---

## Starting the Frontend

### 1. Install Dependencies

```bash
cd frontend
npm install
# or
bun install
```

### 2. Verify Environment Variables

Check that `frontend/.env` or `frontend/.env.development` has:
```
VITE_API_BASE_URL=http://localhost:8080
```

### 3. Start the Frontend

```bash
npm run dev
# or
bun dev
```

Frontend should be available at: http://localhost:5173

---

## Create Your First Admin User

You'll need to create an admin user to log in:

### Method 1: Using curl

```bash
curl -X POST http://localhost:8080/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "Admin@12345",
    "name": "System Administrator",
    "role": "admin",
    "isActive": true
  }'
```

### Method 2: Using psql directly

```bash
docker exec -it laundrybox_public_postgres psql -U laundrybox_public_user -d laundrybox_public_db

# Inside psql, run:
INSERT INTO users (id, name, username, password_hash, role, is_active)
VALUES (
  gen_random_uuid(),
  'System Admin',
  'admin',
  '$2b$10$abcdefghijklmnopqrstuvwxyz1234567890abcdef',  -- This is a placeholder, use the API instead
  'admin',
  true
);
```

**Note:** It's recommended to use the API endpoint (Method 1) as it properly hashes the password.

---

## Default Login

After creating the admin user:
- **URL**: http://localhost:5173/auth
- **Username**: `admin`
- **Password**: `Admin@12345` (or whatever you set)

---

## Stopping the Database

```bash
# Stop the container
cd db
docker-compose down

# Stop and remove all data (⚠️ WARNING: This deletes all data!)
docker-compose down -v
```

---

## Troubleshooting

### Port Already in Use

If port 5433 is already in use, edit `db/docker-compose.yml` and change:
```yaml
ports:
  - "5434:5432"  # Use a different port
```

Then update `backend/.env`:
```
DB_PORT=5434
```

### Connection Refused

1. Make sure Docker is running
2. Verify the container is up: `docker ps`
3. Check container logs: `docker logs laundrybox_public_postgres`

### Schema Import Failed

If you get errors importing the schema:
1. Verify the SQL file exists: `ls -la db/laundry_box_backup.sql`
2. Check for syntax errors in the SQL file
3. Try importing tables one by one

### Backend Cannot Connect to Database

1. Verify `.env` credentials match `docker-compose.yml`
2. Check if the database is accessible: `docker exec -it laundrybox_public_postgres psql -U laundrybox_public_user -d laundrybox_public_db -c "SELECT 1"`
3. Check backend logs for specific error messages

---

## Quick Reference

### Database Connection String

```
postgresql://laundrybox_public_user:laundrybox_public_pass_2026@localhost:5433/laundrybox_public_db
```

### Docker Commands

```bash
# Start database
docker-compose up -d

# Stop database
docker-compose down

# View logs
docker logs laundrybox_public_postgres -f

# Restart database
docker-compose restart

# Access database shell
docker exec -it laundrybox_public_postgres psql -U laundrybox_public_user -d laundrybox_public_db
```

---

## Next Steps

1. ✅ Database running
2. ✅ Schema imported
3. ✅ Backend running
4. ✅ Frontend running
5. ✅ Admin user created
6. 🚀 Start testing the application!

Enjoy working with LaundryBox! 🎉
