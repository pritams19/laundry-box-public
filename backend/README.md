# Laundry Box - Backend API

Laundry Box is a **production-ready backend system** for managing a laundry & dry-cleaning business.  
It is designed with **clean architecture, strong validation, auditability, role-based access control, and public API endpoints for customer-facing features**.

---

## Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   │   ├── db.ts       # Database connection
│   │   └── env.ts      # Environment variables
│   ├── middlewares/     # Express middlewares
│   │   ├── auth.middleware.ts
│   │   ├── role.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── validate.middleware.ts
│   │   └── request-logger.middleware.ts
│   ├── modules/         # Feature modules
│   │   ├── auth/       # Authentication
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
│   ├── shared/          # Shared resources
│   │   ├── enums/      # Centralized enums
│   │   ├── errors/     # Custom error classes
│   │   └── types/      # Shared TypeScript types
│   ├── types/           # Type definitions
│   │   ├── db.types.ts # Database types
│   │   └── express.d.ts # Express type extensions
│   ├── utils/           # Utility functions
│   │   ├── pagination.ts
│   │   └── password.ts
│   ├── app.ts           # Express app setup
│   ├── server.ts        # HTTP server
│   └── index.ts         # Entry point
├── package.json
├── tsconfig.json
└── README.md
```

---

## Backend Architecture

The backend follows a **strict layered, modular architecture**:

### Layers

- **Routes** – API endpoints + middleware wiring
- **Controllers** – HTTP orchestration only (no business logic)
- **Services** – Business logic, transactions, validations
- **Repositories** – Pure database access (PostgreSQL)
- **Middlewares** – Auth, RBAC, validation, logging, errors
- **Utils / Shared** – Pagination, helpers, shared types
- **Enums** – Centralized enums (roles, statuses, actions)
- **Errors** – Typed domain errors

> Controllers are thin.  
> Services own logic.  
> Repos never contain business rules.

---

## Tech Stack

- **Runtime:** Node.js
- **Language:** TypeScript
- **Framework:** Express
- **Database:** PostgreSQL
- **Auth:** JWT (with blacklist-based logout)
- **Validation:** Zod
- **Infra:** Docker (DB)
- **Security:** bcrypt, strong password rules

---

## Authentication & Authorization

### Authentication
- JWT-based authentication
- Token passed via header:

```
Authorization: Bearer <JWT_TOKEN>
```

### Roles (RBAC)

| Role  | Permissions |
|------|-------------|
| admin | Full system access |
| staff | Operational access |

RBAC is enforced via **role middleware at route level**.

---

## Global API Response Contract

### Success
```json
{
  "success": true,
  "data": {}
}
```

### Error
```json
{
  "success": false,
  "message": "Error message",
}
```

> Stack traces are hidden in production.

---

## Validation

- All write APIs use **Zod schemas**
- Validation runs **before controllers**
- Invalid requests never reach services

---

## Audit Logging

- Audited for **all write operations**
- Not audited for read-only APIs
- Stored in `audit_logs` table

Captured fields:
- entityType
- entityId
- action
- beforeState
- afterState
- performedBy
- performedAt

---

## API Contract

Base URL:
```
/
```

---

### Auth

#### Login
```
POST /auth/login
```

Body:
```json
{
  "username": "admin",
  "password": "Strong@Password1"
}
```

#### Logout
```
POST /auth/logout
```
- Revokes current JWT

---

### Users (Admin Only)

#### Create User
```
POST /users
```

#### List Users
```
GET /users
```

#### Get User by ID
```
GET /users/:userId
```

#### Update User Profile
```
PATCH /users/:userId/profile
```

#### Update User Password
```
PATCH /users/:userId/password
```

#### Soft Delete User
```
DELETE /users/:userId
```

---

### Customers

**Access:** Admin, Staff

#### Create Customer
```
POST /customers
```

#### Get Customer by ID
```
GET /customers/:customerId
```

#### List Customers (Paginated)
```
GET /customers?page=1&limit=20
```

#### Update Customer Details
```
PATCH /customers/:customerId
```

---

### Items

**Access:** Admin, Staff

#### Create Item
```
POST /items
```

#### List Items
```
GET /items
```

#### Get Item by ID
```
GET /items/:itemId
```

#### Update Item Status
```
PATCH /items/:itemId
```

#### Delete Item (Soft Delete)
```
DELETE /items/:itemId
```

---

### Services

**Access:** Admin, Staff

#### Create Service
```
POST /services
```

#### List Services
```
GET /services
```

#### Get Service by ID
```
GET /services/:serviceId
```

#### Update Service Status
```
PATCH /services/:serviceId
```

#### Delete Service (Soft Delete)
```
DELETE /services/:serviceId
```

---

### Pricing

**Access:** Admin, Staff

#### Create / Update Pricing
```
POST /pricing
```

Rules:
- Orders fail if pricing is missing
- Only active prices are used
- Unit price is never hardcoded

#### List Pricing
```
GET /pricing
```

---

### Orders

**Access:** Admin, Staff (except public endpoint)

#### Create Order
```
POST /orders
```

- Fully transactional
- Pricing validated via PricingService
- Audit logged

#### List Orders (Paginated)
```
GET /orders?page=1&limit=10&status=pending&paymentStatus=unpaid&customerId=uuid&fromDate=2025-01-01&toDate=2025-12-31
```

**Query Parameters (all optional):**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `status` - Filter by order status (pending, processing, completed, cancelled)
- `paymentStatus` - Filter by payment status (paid, unpaid, partial)
- `customerId` - Filter by customer UUID
- `fromDate` - Filter orders from date (YYYY-MM-DD)
- `toDate` - Filter orders to date (YYYY-MM-DD)

#### Get Order by ID (Protected)
```
GET /orders/:orderId
```

#### Get Order by Order Number (Public - No Auth)
```
GET /orders/public/:orderNumber
```

**Note:** This endpoint is public to support shareable invoice links for customers. Order numbers use random 4-digit suffixes (e.g., ORD-20260112-7108) for security.

#### Update Order Status
```
PATCH /orders/:orderId/status
```

---

### Payments

**Access:** Admin, Staff

#### Record Payment
```
POST /payments
```

- Order total used as source of truth
- Payment status updates order
- Audited

#### List Payments by Order ID
```
GET /payments?orderId=9b1c7bed-6187-4de4-a2eb-2040ce8ef292
```

#### Get Payments Summary
```
GET /payments/summary
```

Returns:
- Total revenue (all time)
- Current month revenue
- Total unpaid amount
- Recent payments list
- Payment statistics

---

### Dashboard

#### Get Dashboard Statistics
```
GET /dashboard/stats
```

**Access:** Admin, Staff

Returns:
- Total orders count
- Pending orders count
- Total revenue
- Total customers
- Month-over-month trends (orders, revenue, customers)
- Recent orders list

---

### Reports

#### Get Reports Summary
```
GET /reports/summary
```

**Access:** Admin only

Returns aggregated business intelligence and analytics.

#### Daily Orders Report
```
GET /reports/orders/daily?date=2025-12-28
```

**Access:** Admin only

#### Daily Orders Report List (Paginated)
```
GET /reports/orders/daily/list?fromDate=2025-12-01&toDate=2025-12-31&page=1&limit=20
```

**Access:** Admin only

---

### Audit Logs

**Access:** Admin only

```
GET /audit-logs?page=1&limit=50
```

---

## Pagination (Standard)

Supported on:
- Orders
- Customers
- Reports
- Audit Logs

Query params:
```
?page=1&limit=20
```

---

## Running Locally

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database (or Docker)

### 1️⃣ Setup Database

#### Option A: Using Docker (Recommended)
```bash
cd db
docker-compose up -d
```

#### Option B: Local PostgreSQL
- Install PostgreSQL locally
- Create a database named `laundry_box`
- Import the schema: `psql -U postgres -d laundry_box -f db/laundry_box_backup.sql`

### 2️⃣ Configure Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Server
NODE_ENV=development
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=laundry_box
DB_USER=postgres
DB_PASSWORD=postgres

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

> **Important**: Change `JWT_SECRET` to a strong random string in production!

### 3. Install Dependencies

```bash
cd backend
npm install
```

### 4. Start Backend

```bash
npm run dev
```

The server will start on `http://localhost:3000`

### 5. Health Check

```bash
curl http://localhost:3000/health
```

Response:
```json
{ "status": "ok" }
```

---

## Available Scripts

```bash
# Start development server with hot reload
npm run dev

# Build TypeScript to JavaScript
npm run build

# Run production build
npm run start
```

---

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NODE_ENV` | No | `development` | Environment mode |
| `PORT` | No | `3000` | Server port |
| `DB_HOST` | Yes | - | PostgreSQL host |
| `DB_PORT` | Yes | - | PostgreSQL port |
| `DB_NAME` | Yes | - | Database name |
| `DB_USER` | Yes | - | Database user |
| `DB_PASSWORD` | Yes | - | Database password |
| `JWT_SECRET` | Yes | - | JWT signing secret |

---

## Security Highlights

- Strong password enforcement (min 8 chars, uppercase, lowercase, number, special char)
- bcrypt hashing with salt rounds
- JWT revocation on logout (token blacklist)
- Input validation on all endpoints (Zod schemas)
- RBAC enforced at route level
- Centralized error handling
- SQL injection protection (parameterized queries)
- CORS configuration
- Rate limiting ready

---

## Project Status

✅ Core backend complete  
✅ Validation, audit, pagination  
✅ Logout support  
🟡 Token cleanup job (optional)  
✅ Frontend integration

---

## Design Principles

- Explicit over implicit
- No hidden side effects
- Services own rules
- Repositories stay dumb
- Errors are first-class citizens

---

## Author

Built by **Pritam Deb**

---

## License

Private - All rights reserved