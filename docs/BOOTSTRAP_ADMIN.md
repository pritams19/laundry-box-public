# Creating Your First Admin User - Detailed Guide

> **📌 Quick Start**: This happens automatically when you follow the [README.md](../README.md) Quick Start guide (Step 4). This document is for troubleshooting if something goes wrong.

---

After setting up the database, you need to create your first admin user to access the application.

## Quick Method (Recommended)

We've created a bootstrap script that safely creates the first admin user with proper password hashing.

### Steps:

1. **Make sure your database is running**
   ```bash
   cd db
   docker-compose up -d
   cd ..
   ```

2. **Make sure the schema is imported**
   ```bash
   docker exec -i laundrybox_public_postgres psql -U laundrybox_public_user -d laundrybox_public_db < db/laundry_box_backup.sql
   ```

3. **Run the bootstrap script**
   ```bash
   cd backend
   npm run bootstrap
   ```

### Expected Output:
```
🔌 Connecting to database...
✅ Connected to database

📝 Creating first admin user...

🔐 Hashing password...
✅ Password hashed
💾 Inserting admin user into database...
✅ Admin user created successfully!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 Login Credentials:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   Username: admin
   Password: Admin@12345
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️  IMPORTANT: Change this password after first login!

🌐 You can now login at: http://localhost:5173/auth
```

### Default Credentials:
- **Username**: `admin`
- **Password**: `Admin@12345`

**⚠️ IMPORTANT**: Change this password immediately after your first login!

---

## What the Script Does:

1. ✅ Connects to your database
2. ✅ Checks if any users already exist (safety check)
3. ✅ Hashes the password using bcrypt (same as the application)
4. ✅ Creates an admin user with proper credentials
5. ✅ Displays login information

---

## Safety Features:

- **Prevents duplicates**: The script will NOT create a user if any users already exist
- **Proper hashing**: Uses the same bcrypt method as the application
- **Idempotent**: Safe to run multiple times (won't create duplicates)

---

## Troubleshooting

### "Users already exist in the database"
This means you already have users in your database. The script won't create duplicates. If you need to reset:

```bash
# Connect to database
docker exec -it laundrybox_public_postgres psql -U laundrybox_public_user -d laundrybox_public_db

# Delete all users (⚠️ WARNING: This removes ALL users!)
DELETE FROM users;

# Exit
\q

# Now run bootstrap again
npm run bootstrap
```

### "Cannot connect to database"
Make sure:
1. Docker container is running: `docker ps | grep laundrybox_public_postgres`
2. Environment variables in `backend/.env` match `db/docker-compose.yml`
3. Database exists: `docker exec -it laundrybox_public_postgres psql -U laundrybox_public_user -d laundrybox_public_db -c "SELECT 1"`

### "ts-node: command not found"
Install dependencies first:
```bash
cd backend
npm install
```

---

## Next Steps

After creating your admin user:

1. **Start the backend**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start the frontend** (in a new terminal)
   ```bash
   cd frontend
   npm run dev
   ```

3. **Login to the application**
   - Go to: http://localhost:5173/auth
   - Username: `admin`
   - Password: `Admin@12345`

4. **Change your password immediately!**
   - After logging in, go to Users section
   - Click on your admin user
   - Update password to something secure

5. **Create additional users** as needed through the UI

---

## Manual Method (Not Recommended)

If for some reason you can't use the bootstrap script, you can manually hash a password and insert it:

```javascript
// Run this in Node.js REPL
const bcrypt = require('bcrypt');
bcrypt.hash('YourPassword', 12, (err, hash) => {
  console.log(hash);
});
```

Then insert into database:
```sql
INSERT INTO users (id, name, username, password_hash, role, is_active, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'System Administrator',
  'admin',
  'PASTE_HASH_HERE',
  'admin',
  true,
  NOW(),
  NOW()
);
```

But seriously, just use the bootstrap script - it's much easier! 😊
