# LaundryBox - Frontend

A modern, mobile-first responsive frontend application for managing a laundry & dry-cleaning business. Built with React, TypeScript, and Vite for optimal performance and developer experience.

---

## Features

### Core Features
- **Dashboard**: Real-time business metrics and analytics
- **Order Management**: Create, track, and manage laundry orders with detailed item tracking
- **Customer Management**: Maintain comprehensive customer records and order history
- **Item & Service Management**: Configure laundry items and services catalog
- **Pricing Management**: Dynamic pricing configuration for item/service combinations
- **Payment Tracking**: Record and monitor payments with order integration
- **User Management**: Admin and staff user roles with granular permissions
- **Audit Log**: Complete system activity tracking and audit trail
- **Reports**: Generate business insights and performance reports

### Customer Communication
- **Order Confirmations & Reminders**: WhatsApp integration for customer communication
- **Receipt Generation**: Shareable invoice links and mobile-optimized printable receipts

### UI/UX Features
- **Mobile-First Design**: Fully responsive on all screen sizes (768px breakpoint)
- **Card-Based Mobile Layout**: Tables convert to cards on mobile devices
- **Responsive Navigation**: Hamburger menu sidebar with Sheet drawer on mobile
- **Branded Authentication**: Gradient backgrounds and professional login UI
- **Profile Popover**: Accessible user profile with role display and logout
- **Toast Notifications**: User-friendly feedback for all actions
- **Loading States**: Clear feedback during data operations
- **Print-Optimized Receipts**: Professional invoices with print-specific styling
- **React Router v7 Future Flags**: Smooth migration path enabled

---

## Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite (fast builds and HMR)
- **Routing**: React Router v6
- **State Management**: TanStack Query (React Query) for server state
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form with Zod validation
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Notifications**: Sonner (toast notifications)
- **Date Handling**: date-fns
- **Printing**: react-to-print
- **Mobile Detection**: Custom hooks (useIsMobile)

---

## Project Structure

```
frontend-v2/
├── public/                  # Static assets
│   ├── favicon.ico
│   ├── placeholder.svg
│   └── robots.txt
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ui/             # shadcn/ui components (button, input, dialog, etc.)
│   │   ├── layout/         # Layout components
│   │   │   ├── DashboardLayout.tsx  # Main dashboard layout wrapper
│   │   │   └── Sidebar.tsx          # Responsive sidebar navigation
│   │   ├── ErrorBoundary.tsx        # Error boundary component
│   │   ├── NavLink.tsx              # Navigation link component
│   │   └── OrderReceipt.tsx         # Mobile-responsive order receipt component
│   ├── contexts/            # React contexts
│   │   └── AuthContext.tsx  # Authentication context
│   ├── hooks/               # Custom React hooks
│   │   ├── use-mobile.tsx       # Mobile breakpoint detection
│   │   ├── use-toast.ts         # Toast notification hook
│   │   ├── useFormData.ts       # Form data fetching hook
│   │   └── usePaginatedData.ts  # Pagination hook
│   ├── lib/                 # Utilities and API clients
│   │   ├── api/            # API service layer
│   │   │   ├── client.ts           # Axios instance & interceptors
│   │   │   ├── auth.service.ts     # Authentication API
│   │   │   ├── customers.service.ts
│   │   │   ├── orders.service.ts
│   │   │   ├── items.service.ts
│   │   │   ├── services.service.ts
│   │   │   ├── pricing.service.ts
│   │   │   ├── payments.service.ts
│   │   │   ├── users.service.ts
│   │   │   ├── reports.service.ts
│   │   │   ├── audit.service.ts
│   │   │   ├── dashboard.service.ts # Dashboard statistics API
│   │   │   └── types.ts            # API types & interfaces
│   │   ├── whatsapp.ts      # WhatsApp integration utilities
│   │   ├── logger.ts        # Logging utilities
│   │   └── utils.ts         # Utility functions
│   ├── pages/               # Page components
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
│   ├── types/               # TypeScript type definitions
│   │   └── database.ts
│   ├── App.css              # App styles
│   ├── App.tsx              # Root component
│   ├── main.tsx             # Entry point
│   ├── index.css            # Global styles
│   └── vite-env.d.ts        # Vite environment types
├── index.html
├── package.json
├── bun.lockb
├── components.json          # shadcn/ui configuration
├── eslint.config.js
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

---

## Custom Hooks

### useFormData
Fetches form data (customers, items, services, pricing) on-demand for order creation forms.
- Only fetches when dialog is open
- Caches data with TanStack Query
- Returns loading state

### usePaginatedData
Generic pagination hook for list pages.
- Handles page state
- Manages page size
- Provides pagination metadata

### useIsMobile
Detects if viewport is mobile (< 768px).
- Returns boolean
- Updates on window resize
- Used for responsive UI logic

---

## Authentication

The frontend implements JWT-based authentication:

- Login flow with username/password
- Token storage in localStorage
- Automatic token injection in API requests
- Token refresh and expiry handling
- Role-based UI rendering (admin/staff)
- Protected routes with authentication guards

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm (or Bun)
- Backend API running (see backend README)

### Installation

1. **Install dependencies**:
   ```bash
   cd frontend-v2
   npm install
   # or
   bun install
   ```

2. **Configure environment variables**:
   
   Create a `.env` file in the frontend-v2 directory:
   ```env
   VITE_API_BASE_URL=http://localhost:3000
   ```

3. **Start development server**:
   ```bash
   npm run dev
   # or
   bun dev
   ```

   The application will be available at `http://localhost:5173`

---

## Available Scripts

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Build for development (with source maps)
npm run build:dev

# Preview production build
npm run preview

# Lint code
npm run lint
```

---

## API Integration

The frontend communicates with the backend API through a centralized service layer:

- **Base URL**: Configured via `VITE_API_BASE_URL` environment variable
- **Authentication**: JWT token in `Authorization: Bearer <token>` header
- **Error Handling**: Centralized error interceptor
- **Request/Response Interceptors**: Automatic token injection and error handling

### API Services

- `auth.service.ts` - Authentication (login/logout)
- `customers.service.ts` - Customer CRUD operations
- `orders.service.ts` - Order management
- `items.service.ts` - Item catalog
- `services.service.ts` - Service catalog
- `pricing.service.ts` - Pricing configuration
- `payments.service.ts` - Payment processing
- `dashboard.service.ts` - Dashboard statistics
- `users.service.ts` - User management
- `reports.service.ts` - Report generation
- `audit.service.ts` - Audit log viewing

---

## Pages & Features

### Dashboard (`/dashboard`)

**Access:** Admin, Staff

- Real-time business metrics (orders, revenue, customers)
- Month-over-month trend indicators
- Recent orders list
- Quick access navigation cards

### Orders (`/orders`)

**Access:** Admin, Staff

- Create new orders with item/service selection
- List orders with pagination
- Filter by status, payment status, customer, date range
- View order details in dialog
- Print order receipts
- WhatsApp order confirmation sharing
- Update order status
- Mobile: Card-based layout

### Customers (`/customers`)

**Access:** Admin, Staff

- Create new customers
- List customers with pagination
- Search customers
- View customer details
- Mobile: Card-based layout

### Items (`/items`)

**Access:** Admin, Staff

- Add new laundry items
- List all items
- Update item status (active/inactive)
- Delete items
- Mobile: Card-based layout

### Services (`/services`)

**Access:** Admin, Staff

- Add new services (e.g., dry clean, wash & iron)
- List all services
- Update service status
- Delete services
- Mobile: Card-based layout

### Pricing (`/pricing`)

**Access:** Admin, Staff

- Configure item-service pricing combinations
- View pricing matrix
- Update prices
- Mobile: Optimized grid layout

### Payments (`/payments`)

**Access:** Admin, Staff

- Payment summary statistics
- Recent payments list
- Filter by payment status
- Send WhatsApp payment reminders
- Mobile: Card-based layout

### Users (`/users`)

**Access:** Admin only

- Create new users (admin/staff)
- List all users
- View user details
- Update user profiles
- Change user passwords
- Soft delete users
- Mobile: Card-based layout

### Reports (`/reports`)

**Access:** Admin only

- Business reports and analytics
- Date range filtering
- Export capabilities
- Mobile: Responsive tables

### Audit Log (`/audit`)

**Access:** Admin only

- System activity tracking
- User action history
- Pagination
- Filtering by date, user, action
- Mobile: Card-based layout

### Public Invoice (`/invoice/:orderNumber`)

**Access:** Public (no auth required)

- View order invoice
- Print invoice
- Download as PDF
- Mobile-optimized layout
- Copyright footer

---

## UI Components

Built with shadcn/ui, a collection of re-usable components built using Radix UI and Tailwind CSS:

- Forms (Input, Select, Checkbox, Radio, Switch)
- Data Display (Table, Card, Badge, Avatar)
- Feedback (Alert, Toast, Dialog, Sheet)
- Navigation (Tabs, Breadcrumb, Pagination)
- Overlays (Dialog, Popover, Tooltip, Sheet)

---

## WhatsApp Integration

### Implementation
Uses WhatsApp's free wa.me URL scheme (no API costs):
```
https://wa.me/{phone}?text={encoded_message}
```

### Features
- **Order Confirmations**: Send order details with invoice link
- **Payment Reminders**: Send payment reminder for unpaid orders
- **Public Invoice Links**: Include shareable invoice URL in messages
- **Phone Formatting**: Automatic country code handling (+91)
- **Message Templates**: Pre-formatted professional messages

### Usage
- Orders Page: Click WhatsApp icon next to any order
- Payments Page: Click WhatsApp icon for unpaid orders
- Mobile: Opens WhatsApp app directly
- Desktop: Opens WhatsApp Web

### Message Format
Short message with order number and clickable invoice link (all details in invoice).

---

## Security Features

- JWT token authentication
- Automatic logout on token expiry
- Protected routes requiring authentication
- Role-based access control (RBAC)
- Secure token storage in localStorage
- XSS protection via React
- CSRF protection considerations

---

## State Management

### Server State (TanStack Query)
- API data caching with automatic revalidation
- Background refetching
- Optimistic updates
- Query invalidation on mutations
- Stale-time configuration (5 minutes default)
- DevTools for debugging queries

### Client State
- AuthContext for authentication state
- React Hook Form for form state
- Local state with useState for UI interactions

### Cache Management
- Automatic cache invalidation on data mutations
- Manual invalidation via queryClient
- Cache persistence across page navigation

---

## Error Handling

### Global Error Boundary
- Catches React component errors
- Displays user-friendly error message
- Logs errors to console

### API Error Handling
- Axios interceptor for global error handling
- Automatic token refresh on 401
- Toast notifications for API errors
- Network error detection
- Retry logic for failed requests

### Form Validation
- Client-side validation with Zod schemas
- Real-time validation feedback
- Server error display

---

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

**Mobile Browsers:**
- Safari iOS (latest)
- Chrome Android (latest)

---

## Performance Optimizations

### Build Optimizations
- Vite for fast HMR and optimized builds
- Code splitting with React.lazy (when implemented)
- Tree shaking for smaller bundle size
- Asset optimization (images, fonts)

### Runtime Optimizations
- TanStack Query caching reduces API calls
- Debounced search inputs
- Pagination to limit data fetching
- Lazy loading of heavy components
- Memoization of expensive calculations

### Data Fetching
- Parallel data fetching with Promise.all
- Stale-while-revalidate pattern
- Background refetching
- Optimistic updates for better UX

---

## Responsive Design

The application is fully responsive with mobile-first approach:

### Breakpoints
- **Mobile**: < 768px (sm breakpoint)
- **Tablet**: 768px - 1023px (md breakpoint)
- **Desktop**: 1024px+ (lg breakpoint)

### Mobile Optimizations
- **Navigation**: Hamburger menu with Sheet drawer
- **Tables**: Automatic conversion to card-based layouts
- **Forms**: Full-width inputs and buttons
- **Dialogs**: Full-screen on mobile, modal on desktop
- **Sidebar**: Collapsible with smooth animations
- **Invoice**: Optimized print layout with smaller fonts
- **Buttons**: Icon-only on mobile, text + icon on desktop
- **Profile**: Accessible popover with role display

### Responsive Components
- Orders, Customers, Items, Services: Card layouts on mobile
- Payments: Optimized customer info layout
- Dashboard: Stacked metric cards
- Invoice: Mobile-optimized with card view for items
- Auth: Full-screen gradient background

---

## Debugging

### Development Tools

```bash
# Enable React DevTools
# Install React Developer Tools browser extension

# Enable TanStack Query DevTools
# Automatically available in development mode
```

### Common Issues

**API connection errors**:
- Check `VITE_API_BASE_URL` in `.env`
- Ensure backend server is running
- Check browser console for CORS errors

**Build errors**:
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Clear Vite cache: `rm -rf node_modules/.vite`

---

## Deployment

### Production Build

```bash
npm run build
```

Output will be in the `dist/` directory.

### Environment Variables

Set the following for production:

```env
VITE_API_BASE_URL=https://your-api-domain.com
```

### Hosting Options

- **Vercel**: Connect GitHub repo, auto-deploy
- **Netlify**: Drag & drop `dist/` folder or connect repo
- **AWS S3 + CloudFront**: Upload `dist/` to S3 bucket
- **Docker**: Create Nginx container serving `dist/`

---

## Author

Built by **Pritam Deb**

---

## License

Private - All rights reserved

