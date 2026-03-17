# LaundryBox

A comprehensive, production-ready management system for laundry & dry-cleaning businesses. Built with React, TypeScript, Node.js, Express, and PostgreSQL.

> **🎯 Perfect for**: Laundry shops, dry cleaners, and garment care businesses looking for a modern, feature-rich management system.

---

## ✨ Key Features

- 📦 **Order Management** - Create, track, and manage orders with detailed item tracking
- 👥 **Customer Management** - Comprehensive customer records and order history
- 💰 **Dynamic Pricing** - Flexible per-item and per-service pricing configuration
- 💳 **Payment Processing** - Track payments with multiple payment modes
- 🧾 **Professional Invoices** - Mobile-responsive receipts with WhatsApp sharing
- 📊 **Reports & Analytics** - Real-time business metrics and insights
- 🔐 **Role-Based Access** - Admin and staff user roles with proper authentication
- 📝 **Audit Logging** - Complete system activity tracking
- 📱 **Responsive Design** - Works on mobile, tablet, and desktop

---

## 🚀 Quick Start (5 Minutes)

### Prerequisites

- **Node.js** 18+ and npm
- **Docker** (for PostgreSQL database)
- **Git**

### Step 1: Clone the Repository

```bash
git clone https://github.com/your-username/laundry-box-public.git
cd laundry-box-public
```

### Step 2: Start the Database

```bash
cd db
docker-compose up -d
cd ..
```

This will start PostgreSQL on **port 5433** (to avoid conflicts with other databases).

### Step 3: Import the Database Schema

```bash
docker exec -i laundrybox_public_postgres psql -U laundrybox_public_user -d laundrybox_public_db < db/laundry_box_backup.sql
```

**Verify it worked:**
```bash
docker exec -it laundrybox_public_postgres psql -U laundrybox_public_user -d laundrybox_public_db -c "\dt"
```

You should see tables like: `users`, `customers`, `orders`, `payments`, etc.

### Step 4: Create Your First Admin User

```bash
cd backend
npm install
npm run bootstrap
```

This will create an admin user with these credentials:
- **Username**: `admin`
- **Password**: `Admin@12345`

⚠️ **Important**: Change this password after first login!

### Step 5: Start the Backend

```bash
# (You should already be in the backend folder)
npm run dev
```

Backend will run on `http://localhost:8080`

**Expected output:**
```
LaundryBox backend running on port 8080
```

### Step 6: Start the Frontend

Open a **new terminal**:

```bash
cd frontend
npm install
npm run dev
```

Frontend will run on `http://localhost:5173`

### Step 7: Login & Start Using! 🎉

1. Open your browser: **http://localhost:5173/auth**
2. Login with:
   - Username: `admin`
   - Password: `Admin@12345`
3. **Change your password** immediately (go to Users section)
4. Start managing your laundry business!

---

## 📁 Project Structure

```
laundry-box-public/
├── backend/           # Node.js + Express API
│   ├── src/
│   │   ├── modules/   # Feature modules (auth, users, orders, etc.)
│   │   ├── config/    # Database and environment config
│   │   ├── middlewares/ # Auth, validation, error handling
│   │   └── scripts/   # Bootstrap script for first admin
│   └── package.json
├── frontend/          # React + Vite app
│   ├── src/
│   │   ├── pages/     # Main pages (Dashboard, Orders, etc.)
│   │   ├── components/ # Reusable UI components
│   │   ├── lib/       # API client and utilities
│   │   └── contexts/  # React contexts (Auth)
│   └── package.json
├── db/
│   ├── docker-compose.yml  # PostgreSQL setup
│   └── laundry_box_backup.sql  # Database schema
└── docs/              # Deployment guides
```

---

## 🛠️ Tech Stack

### Backend
- Node.js 18+ & TypeScript
- Express.js
- PostgreSQL 16
- JWT Authentication
- Zod for validation
- Bcrypt for password hashing

### Frontend
- React 18 & TypeScript
- Vite (build tool)
- TanStack Query (data fetching)
- shadcn/ui + Tailwind CSS
- React Hook Form + Zod
- Axios

---

## 📚 Additional Documentation

- **[Database Credentials & Setup](docs/SETUP.md)** - Detailed database configuration
- **[Creating Admin Users](docs/BOOTSTRAP_ADMIN.md)** - Troubleshooting admin creation
- **[Deploy to Railway](docs/DEPLOYMENT_RAILWAY.md)** - Production deployment guide
- **[Deploy to Vercel](docs/DEPLOYMENT_VERCEL.md)** - Frontend deployment guide
- **[Security Audit Report](SECURITY_AUDIT.md)** - Security measures taken

---

## 🔧 Configuration

### Database Configuration

The database runs on **port 5433** by default (from `db/docker-compose.yml`):

```yaml
Database: laundrybox_public_db
Username: laundrybox_public_user
Password: laundrybox_public_pass_2026
Port: 5433
```

These credentials are already configured in `backend/.env`.

### Environment Variables

**Backend** (`backend/.env`):
```env
NODE_ENV=development
PORT=8080
DB_HOST=localhost
DB_PORT=5433
DB_NAME=laundrybox_public_db
DB_USER=laundrybox_public_user
DB_PASSWORD=laundrybox_public_pass_2026
JWT_SECRET=dev-jwt-secret-change-in-production-abc123xyz789
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

**Frontend** (create `frontend/.env`):
```env
VITE_API_BASE_URL=http://localhost:8080
```

---

## 🐛 Troubleshooting

### Database Connection Issues

**Problem**: Backend can't connect to database
```bash
# Check if container is running
docker ps | grep laundrybox_public_postgres

# Check container logs
docker logs laundrybox_public_postgres

# Restart container
cd db && docker-compose restart
```

### Port Already in Use

**Problem**: Port 5433 or 8080 is already in use

For database (port 5433):
1. Edit `db/docker-compose.yml`: change `5433:5432` to `5434:5432`
2. Edit `backend/.env`: change `DB_PORT=5433` to `DB_PORT=5434`

For backend (port 8080):
1. Edit `backend/.env`: change `PORT=8080` to `PORT=8081`
2. Edit `frontend/.env`: change `VITE_API_BASE_URL` to use port 8081

### Can't Create Admin User

**Problem**: `npm run bootstrap` fails

```bash
# Make sure database is running
docker ps | grep laundrybox_public_postgres

# Make sure schema is imported
docker exec -it laundrybox_public_postgres psql -U laundrybox_public_user -d laundrybox_public_db -c "\dt"

# Make sure backend dependencies are installed
cd backend && npm install

# Try again
npm run bootstrap
```

### Frontend Build Errors

```bash
# Clear node_modules and reinstall
cd frontend
rm -rf node_modules
npm install

# Try again
npm run dev
```

---

## 🎯 What's Next?

After logging in for the first time:

1. **Change your password** - Go to Users section and update the admin password
2. **Add items** - Go to Items section and add your laundry items (shirt, pants, etc.)
3. **Add services** - Go to Services section and add services (wash, dry clean, iron, etc.)
4. **Configure pricing** - Go to Pricing section and set prices for each item-service combination
5. **Add customers** - Go to Customers section and add your first customer
6. **Create orders** - Go to Orders section and create your first order!

---

## 📖 API Documentation

The backend API runs on `http://localhost:8080/api`

### Main Endpoints:

- **Auth**: `/api/auth/login`, `/api/auth/logout`
- **Users**: `/api/users` (admin only)
- **Customers**: `/api/customers`
- **Items**: `/api/items`
- **Services**: `/api/services`
- **Pricing**: `/api/pricing`
- **Orders**: `/api/orders`
- **Payments**: `/api/payments`
- **Dashboard**: `/api/dashboard/stats`
- **Reports**: `/api/reports`
- **Audit**: `/api/audit` (admin only)

Health check: `GET /health`

---

## 🤝 Contributing

This is an open-source project. Feel free to:
- Report bugs
- Suggest features  
- Submit pull requests
- Use it for your business (it's MIT licensed!)

---

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

Copyright (c) 2026 Pritam Deb

---

## ⭐ Star This Repo!

If you find this project useful, please give it a star! It helps others discover it.

---

## 💬 Questions or Issues?

- Check the [docs/](docs/) folder for detailed guides
- Review [SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md) for security info
- Open an issue on GitHub if you need help

Happy laundering! 🧺✨