# LaundryBox

A comprehensive, production-ready management system for laundry & dry-cleaning businesses. Features customer management, order tracking, payment processing, pricing configuration, detailed reporting, and complete audit trails.

---

## Key Features

### Business Operations
- **Order Management**: Create, track, and manage laundry orders with detailed item tracking
- **Customer Management**: Maintain comprehensive customer records and order history
- **Item & Service Catalog**: Configure laundry items and services with flexible pricing
- **Dynamic Pricing**: Per-item and per-service pricing configuration
- **Payment Processing**: Track payments with order integration
- **Receipt Generation**: Professional invoices with terms & conditions, shareable links
- **Customer Communication**: Order confirmations and payment reminders via WhatsApp

### User Interface
- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop
- **Dashboard Layout**: Sidebar navigation with collapsible menu
- **Professional Branding**: Gradient backgrounds and modern UI
- **Real-time Feedback**: Toast notifications for user actions

### Administration
- **User Management**: Role-based access control (Admin/Staff)
- **Audit Logging**: Complete system activity tracking
- **Reports & Analytics**: Business insights and performance metrics
- **Dashboard**: Real-time business metrics

### Technical Features
- **Clean Architecture**: Modular, maintainable codebase
- **Strong Validation**: Input validation at all layers
- **JWT Authentication**: Secure token-based auth with logout support
- **Role-Based Access Control**: Granular permissions
- **RESTful API**: Well-documented, consistent API
- **TypeScript**: Type-safe development throughout
- **Accessibility**: ARIA labels, semantic HTML, keyboard navigation

---

## Architecture

This is a **monorepo** containing:

```
laundry-box/
├── backend/           # Node.js + TypeScript + Express API
├── frontend-v2/       # React + TypeScript + Vite frontend
├── frontend/          # Next.js frontend (legacy)
├── db/                # PostgreSQL database (Docker + SQL)
└── README.md          # This file
```

### Tech Stack

#### Backend
- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Framework**: Express
- **Database**: PostgreSQL
- **Authentication**: JWT
- **Validation**: Zod
- **Security**: bcrypt, password policies
- **Architecture**: Layered (Routes → Controllers → Services → Repositories)

#### Frontend (v2 - Current)
- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **State**: TanStack Query (React Query)
- **UI**: shadcn/ui + Tailwind CSS
- **Forms**: React Hook Form + Zod
- **HTTP**: Axios

#### Database
- **DBMS**: PostgreSQL 16+
- **Deployment**: Docker Compose
- **Migrations**: SQL scripts

---

## Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **PostgreSQL** 16+ (or Docker)
- **Git**

### 1. Clone Repository

```bash
git clone https://github.com/your-username/laundry-box-public.git
cd laundry-box-public
```

### 2. Setup Database

Using Docker (recommended):
```bash
cd db
docker-compose up -d
```

Or import to local PostgreSQL:
```bash
psql -U postgres -d laundry_box -f db/laundry_box_backup.sql
```

### 3. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cat > .env << EOF
NODE_ENV=development
PORT=8080
DB_HOST=localhost
DB_PORT=5432
DB_NAME=laundry_box
DB_USER=postgres
DB_PASSWORD=postgres
JWT_SECRET=$(openssl rand -base64 32)
EOF

# Start server
npm run dev
```

Backend will run on `http://localhost:8080`

### 4. Setup Frontend

```bash
cd frontend-v2

# Install dependencies
npm install
# or use bun
bun install

# Create .env file
cat > .env << EOF
VITE_API_BASE_URL=http://localhost:8080
EOF

# Start dev server
npm run dev
# or
bun dev
```

Frontend will run on `http://localhost:3000`

### 5. Access Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **API Health**: http://localhost:8080/health

### Default Login Credentials

Check your database for default users or create one using the API:

```bash
# Example: Create admin user
curl -X POST http://localhost:8080/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "Admin@123",
    "role": "admin",
    "fullName": "System Admin"
  }'
```

---

## Documentation

- **Backend API**: See [backend/README.md](backend/README.md)
  - API endpoints and contracts
  - Authentication guide
  - Database schema
  - Architecture details

- **Frontend**: See [frontend-v2/README.md](frontend-v2/README.md)
  - Component structure
  - Routing and navigation
  - State management
  - UI components

- **Database**: See [db/README.md](db/README.md) (if exists)
  - Schema design
  - Setup instructions
  - Backup/restore

---

## Project Structure

### Backend Structure

```
backend/
├── src/
│   ├── config/         # Configuration (db, env)
│   ├── middlewares/    # Express middlewares (auth, validation, error, logging)
│   ├── modules/        # Feature modules
│   │   ├── auth/       # Authentication (login, logout)
│   │   ├── users/      # User management
│   │   ├── customers/  # Customer management
│   │   ├── items/      # Item catalog
│   │   ├── services/   # Service catalog
│   │   ├── pricing/    # Pricing configuration
│   │   ├── orders/     # Order management
│   │   ├── payments/   # Payment processing
│   │   ├── dashboard/  # Dashboard statistics & metrics
│   │   ├── reports/    # Business reports
│   │   └── audit/      # Audit logging
│   ├── shared/         # Shared resources
│   │   ├── enums/      # Centralized enums
│   │   ├── errors/     # Custom error classes
│   │   └── types/      # Shared TypeScript types
│   ├── types/          # Type definitions (db.types.ts, express.d.ts)
│   ├── utils/          # Utilities (pagination, password)
│   ├── app.ts          # Express app setup
│   ├── server.ts       # HTTP server
│   └── index.ts        # Entry point
├── package.json
└── tsconfig.json
```

### Frontend Structure

```
frontend/
├── public/             # Static assets (favicon, robots.txt)
├── src/
│   ├── components/     # Reusable UI components
│   │   ├── ui/         # shadcn/ui components
│   │   ├── layout/     # Layout components (DashboardLayout, Sidebar)
│   │   ├── ErrorBoundary.tsx
│   │   ├── NavLink.tsx
│   │   └── OrderReceipt.tsx  # Mobile-responsive invoice component
│   ├── contexts/       # React contexts (AuthContext)
│   ├── hooks/          # Custom React hooks (use-mobile, use-toast, useFormData, usePaginatedData)
│   ├── lib/            # API services and utilities
│   │   ├── api/        # API service layer
│   │   │   ├── client.ts           # Axios instance & interceptors
│   │   │   ├── auth.service.ts
│   │   │   ├── customers.service.ts
│   │   │   ├── orders.service.ts
│   │   │   ├── items.service.ts
│   │   │   ├── services.service.ts
│   │   │   ├── pricing.service.ts
│   │   │   ├── payments.service.ts
│   │   │   ├── users.service.ts
│   │   │   ├── reports.service.ts
│   │   │   ├── audit.service.ts
│   │   │   ├── dashboard.service.ts    # Dashboard statistics
│   │   │   └── types.ts            # API types
│   │   ├── whatsapp.ts             # WhatsApp integration utilities
│   │   ├── logger.ts               # Logging utilities
│   │   └── utils.ts
│   ├── pages/          # Page components
│   │   ├── Index.tsx
│   │   ├── Auth.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Orders.tsx
│   │   ├── Customers.tsx
│   │   ├── Items.tsx
│   │   ├── Services.tsx
│   │   ├── Pricing.tsx
│   │   ├── Payments.tsx
│   │   ├── Users.tsx
│   │   ├── Reports.tsx
│   │   ├── Audit.tsx
│   │   ├── PublicInvoice.tsx    # Public invoice page (no auth)
│   │   ├── Unauthorized.tsx
│   │   └── NotFound.tsx
│   ├── types/          # TypeScript types (database.ts)
│   ├── App.tsx         # Root component
│   ├── App.css
│   ├── main.tsx        # Entry point
│   └── index.css       # Global styles
├── components.json     # shadcn/ui configuration
├── tailwind.config.ts
├── vite.config.ts
└── package.json
```

---

## Authentication & Authorization

### Authentication Flow

1. User logs in with username/password
2. Backend validates credentials and issues JWT token
3. Frontend stores token in localStorage
4. Token included in `Authorization` header for all requests
5. Backend validates token on each request
6. Logout revokes token (blacklist)

### Roles & Permissions

| Role | Permissions |
|------|-------------|
| **Admin** | Full system access (users, orders, customers, reports, audit logs) |
| **Staff** | Operational access (orders, customers, payments, reports) |

---

## WhatsApp Integration

### Overview
The system includes built-in WhatsApp integration for customer communication using the free wa.me URL scheme (no WhatsApp Business API costs).

### Features
- **Order Confirmations**: Share order details with customers immediately after order creation
- **Payment Reminders**: Send payment reminders for unpaid orders
- **Invoice Sharing**: Customers receive clickable links to view/download invoices
- **Mobile Optimized**: Works seamlessly on all devices

### How It Works
1. **WhatsApp Buttons**: Available on Orders and Payments pages
2. **Message Generation**: System creates pre-filled WhatsApp messages with order details and invoice link
3. **Invoice URL**: Format: `https://your-domain.com/invoice/ORD-20260112-7108`
4. **Public Access**: Invoices are accessible without login using order number
5. **Redirect**: Opens WhatsApp Web or App based on device

### Technical Details
- **URL Scheme**: `https://wa.me/{phone}?text={encoded_message}`
- **Phone Format**: Automatically formats to international (+91 country code)
- **Order Numbers**: Random 4-digit suffix for security (e.g., ORD-20260112-7108)
- **No API Costs**: Uses free WhatsApp URL scheme
- **Browser Compatibility**: Works on Safari, Chrome, Firefox (mobile & desktop)

### Security Considerations
- Public invoice endpoint: `/api/orders/public/:orderNumber`
- No authentication required for customer access
- Random order numbers prevent easy guessing
- Rate limiting recommended for production (future enhancement)

---

## Development

### Backend Development

```bash
cd backend
npm run dev          # Start with hot reload
npm run build        # Build for production
npm run start        # Run production build
```

### Frontend Development

```bash
cd frontend
npm run dev          # Start dev server
npm run build        # Production build
npm run preview      # Preview production build
npm run lint         # Lint code
```

### Database Management

```bash
cd db
docker-compose up -d     # Start database
docker-compose down      # Stop database
docker-compose logs -f   # View logs
```

---

## API Overview

### Base URL
```
http://localhost:8080
```

### Key Endpoints

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/health` | GET | No | Health check |
| `/auth/login` | POST | No | User login |
| `/auth/logout` | POST | Yes | User logout |
| `/users` | GET, POST | Admin | User management |
| `/customers` | GET, POST | Yes | Customer management |
| `/items` | GET, POST | Yes | Item catalog |
| `/services` | GET, POST | Yes | Service catalog |
| `/pricing` | GET, POST | Yes | Pricing configuration |
| `/dashboard/stats` | GET | Yes | Dashboard statistics |
| `/orders` | GET, POST | Yes | Order management |
| `/orders/public/:orderNumber` | GET | No | Public invoice access |
| `/payments` | GET, POST | Yes | Payment processing |
| `/payments/summary` | GET | Yes | Payment statistics |
| `/reports/*` | GET | Admin | Business reports |
| `/audit-logs` | GET | Admin | Audit trail |

See [backend/README.md](backend/README.md) for complete API documentation.

---

## Deployment

### Backend Deployment

**Option 1: Docker**
```bash
cd backend
docker build -t laundry-box-backend .
docker run -p 3000:3000 --env-file .env laundry-box-backend
```

**Option 2: Traditional Hosting** (Heroku, AWS, DigitalOcean)
```bash
npm run build
npm run start
```

Set environment variables on your hosting platform.

### Frontend Deployment

**Option 1: Vercel/Netlify** (Recommended)
- Connect GitHub repository
- Set build command: `npm run build`
- Set publish directory: `dist`
- Add environment variable: `VITE_API_BASE_URL`

**Option 2: Static Hosting** (AWS S3, Nginx)
```bash
npm run build
# Upload dist/ folder to hosting
```

### Database Deployment

- **Managed**: AWS RDS, Google Cloud SQL, Azure Database
- **Self-hosted**: PostgreSQL on VPS with Docker

---

## Troubleshooting

### Backend Issues

**Cannot connect to database**
- Check PostgreSQL is running: `docker ps` or `pg_isready`
- Verify `.env` database credentials
- Check database exists: `psql -U postgres -l`

**Port already in use**
- Change `PORT` in `.env`
- Kill process: `lsof -ti:3000 | xargs kill -9`

### Frontend Issues

**API connection failed**
- Ensure backend is running
- Check `VITE_API_BASE_URL` in `.env`
- Check browser console for CORS errors
- Verify backend CORS settings

**Build errors**
- Clear cache: `rm -rf node_modules/.vite`
- Reinstall: `rm -rf node_modules && npm install`

---

## Testing

```bash
# Backend tests (when implemented)
cd backend
npm test

# Frontend tests (when implemented)
cd frontend-v2
npm test
```

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## License

Private - All rights reserved

---

## Author

**Pritam Deb**

---

## License

Private - All rights reserved