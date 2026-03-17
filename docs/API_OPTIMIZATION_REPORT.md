# 🔍 API Performance Optimization Report

**Date:** January 9, 2026  
**Project:** Laundry Box Management System  
**Analysis Scope:** Frontend pages and Backend API endpoints

---

## **🚨 CRITICAL ISSUES - High Impact**

### **1. Dashboard Page - Multiple Redundant API Calls**
**File:** `frontend-v2/src/pages/Dashboard.tsx` (Lines 48-140)

**Current Issue:**
- Fetches **ALL orders** from `/orders` API
- Fetches **ALL customers** from `/customers` API
- Performs client-side filtering and calculations for:
  - Current month vs previous month orders
  - Revenue calculations
  - Customer growth trends
  - Recent orders list

**Problem:** For a production system with thousands of orders/customers, this will:
- Transfer huge amounts of unnecessary data over network
- Cause slow page load times
- Consume excessive memory on client-side
- Perform heavy computations in the browser

**Recommended Solution:**
Create a dedicated **dashboard statistics endpoint**: `GET /api/dashboard/stats`
- Use SQL aggregations (`COUNT`, `SUM`, `GROUP BY`) with date filters
- Return only computed metrics (not raw data)
- Add a separate endpoint for recent orders with `LIMIT 10`

**Expected Improvement:** ~90% reduction in data transfer, 5-10x faster load time

---

### **2. Reports Page - Same Issue as Dashboard**
**File:** `frontend-v2/src/pages/Reports.tsx` (Lines 48-95)

**Current Issue:**
- Fetches **ALL orders** and **ALL customers**
- Client-side filtering by date ranges (today, week, month)
- Client-side revenue calculations

**Recommended Solution:**
Create **reports API endpoint**: `GET /api/reports/summary?period=today|week|month`
- Backend already has reports module but it's not being used
- Use database date functions for filtering
- Return aggregated statistics only

---

### **3. Payments Page - N+1 Query Problem**
**File:** `frontend-v2/src/pages/Payments.tsx` (Lines 40-60)

**Current Issue:**
```typescript
const ordersWithPaymentModes = await Promise.all(
  data.map(async (order) => {
    if (order.paymentStatus === 'paid') {
      const payments = await paymentsService.getByOrder(order.id);
      // ...
    }
  })
);
```

**Problem:** 
- Fetches all orders first
- Then makes a **separate API call for EACH paid order** to get payment mode
- For 100 paid orders = 101 total API calls (1 + 100)

**Recommended Solution:**
Modify the orders list query to use SQL JOIN:
```sql
SELECT o.*, p.mode as payment_mode
FROM orders o
LEFT JOIN payments p ON p.order_id = o.id
WHERE p.paid_at IS NOT NULL OR o.payment_status = 'unpaid'
ORDER BY o.created_at DESC
```

**Expected Improvement:** From 101 API calls to 1 API call

---

### **4. Orders Page - Same N+1 Problem**
**File:** `frontend-v2/src/pages/Orders.tsx` (Lines 95-118)

**Current Issue:**
- Same N+1 issue for payment modes in list view
- Additionally, when viewing order details:
  - Separate API call to fetch full order (line 309)
  - Separate API call to fetch customer (line 314)
  - Separate API call to fetch payments (line 323)

**Recommended Solution:**
1. **For list view:** Add `LEFT JOIN customers` and `LEFT JOIN payments` in the orders list query
2. **For detail view:** Modify `GET /orders/:id` to include customer data using JOIN

Current backend query in `backend/src/modules/orders/orders.repo.ts`:
```sql
SELECT ... FROM orders WHERE id = $1
```

Should be:
```sql
SELECT 
  o.*,
  c.id as customer_id,
  c.name as customer_name,
  c.phone as customer_phone,
  p.mode as payment_mode
FROM orders o
LEFT JOIN customers c ON c.id = o.customer_id
LEFT JOIN payments p ON p.order_id = o.id
WHERE o.id = $1
```

---

## **⚠️ MEDIUM PRIORITY**

### **5. Orders Page - Fetching All Reference Data**
**File:** `frontend-v2/src/pages/Orders.tsx` (Lines 91-99)

**Current Issue:**
```typescript
const [ordersResponse, customersResponse, itemsData, servicesData, pricingData] = await Promise.all([
  ordersService.getAll({ page, limit, ... }),
  customersService.getAll(), // Fetches ALL customers
  itemsService.getAll(),      // Fetches ALL items
  servicesService.getAll(),   // Fetches ALL services
  pricingService.getAll(),    // Fetches ALL pricing
]);
```

**Problem:**
- Orders are paginated (good!)
- But customers, items, services, and pricing are fetched entirely (bad!)
- For dropdowns/lookups, this is okay for small datasets
- Will become problematic with 10,000+ customers

**Recommended Solution:**
- For **items/services/pricing**: Keep as-is (likely small datasets, needed for order creation)
- For **customers**: Implement autocomplete/search instead of loading all
  - Add endpoint: `GET /api/customers/search?q=phone_or_name`
  - Load customer data only when dropdown is opened

---

### **6. Audit Page - Fetching All Users**
**File:** `frontend-v2/src/pages/Audit.tsx` (Lines 49-55)

**Current Issue:**
- Fetches all audit logs (paginated - good!)
- Fetches **ALL users** to display user names in audit logs

**Recommended Solution:**
Modify audit logs query to include user name via JOIN:
```sql
SELECT 
  a.*,
  u.username,
  u.full_name
FROM audit_logs a
LEFT JOIN users u ON u.id = a.performed_by
ORDER BY a.created_at DESC
```

---

## **✅ GOOD PRACTICES (Already Implemented)**

1. **Customers Page** - Properly paginated ✓
2. **Items/Services/Pricing Pages** - Simple lists without joins (appropriate) ✓
3. **Users Page** - Simple list without excessive joins ✓

---

## **📊 SUMMARY TABLE**

| Page | Current API Calls | Data Transferred | Recommended Calls | Improvement |
|------|------------------|------------------|-------------------|-------------|
| **Dashboard** | 2 (all data) | ~100MB (10k orders) | 1 (aggregated) | ~99% reduction |
| **Reports** | 2 (all data) | ~100MB | 1 (aggregated) | ~99% reduction |
| **Payments** | 1 + N (N+1) | Medium | 1 (with JOIN) | N calls eliminated |
| **Orders List** | 5 + N (N+1) | Medium | 5 (with JOIN) | N calls eliminated |
| **Order Details** | 3 per view | Small | 1 per view | 67% reduction |
| **Audit** | 2 | Small-Medium | 1 (with JOIN) | 50% reduction |

---

## **🎯 RECOMMENDED IMPLEMENTATION ORDER**

### **Phase 1 - Quick Wins (1-2 days)**
1. Fix N+1 queries in Payments page (add JOIN for payment_mode)
2. Fix N+1 queries in Orders list (add JOIN for payment_mode)
3. Fix Order details view (add JOIN for customer data)

### **Phase 2 - High Impact (2-3 days)**
4. Create dashboard statistics endpoint with aggregations
5. Create reports summary endpoint

### **Phase 3 - Nice to Have (1-2 days)**
6. Add user JOIN to audit logs
7. Implement customer search/autocomplete (if customer count grows)

---

## **💡 TECHNICAL IMPLEMENTATION NOTES**

### **For Backend Developers:**
- All JOIN modifications should be in `*.repo.ts` files
- Keep business logic in `*.service.ts` files
- Update TypeScript types to include joined fields
- Add proper indexes on foreign keys (customer_id, order_id, etc.)

### **Database Indexes to Add:**
```sql
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_audit_logs_performed_by ON audit_logs(performed_by);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
```

### **For Frontend Developers:**
- Remove manual customer/payment fetching loops
- Rely on data returned from single endpoint
- Keep error handling for backward compatibility during migration

---

## **📈 EXPECTED PERFORMANCE IMPROVEMENTS**

- **Page Load Time:** 5-10x faster for Dashboard/Reports
- **API Calls:** ~90% reduction overall
- **Data Transfer:** ~95% reduction for statistics pages
- **Database Load:** ~80% reduction in query count
- **User Experience:** Near-instant page loads even with large datasets

---

## **🔧 SPECIFIC CODE CHANGES NEEDED**

### **1. Backend - Orders Repository (orders.repo.ts)**

#### For `listOrdersRepo` function:
```typescript
// Add to the SELECT clause:
const dataQuery = `
  SELECT
    o.id,
    o.order_no AS "orderNumber",
    o.customer_id AS "customerId",
    o.status,
    o.payment_status AS "paymentStatus",
    o.delivery_date AS "deliveryDate",
    o.total_amount AS "totalAmount",
    o.created_by AS "createdBy",
    o.created_at AS "createdAt",
    c.name AS "customerName",
    c.phone AS "customerPhone",
    p.mode AS "paymentMode"
  FROM orders o
  LEFT JOIN customers c ON c.id = o.customer_id
  LEFT JOIN payments p ON p.order_id = o.id
  ${whereSQL}
  ORDER BY o.created_at DESC
  LIMIT $${idx++}
  OFFSET $${idx++}
`;
```

#### For `findOrderByIdRepo` function:
```typescript
const orderQuery = `
  SELECT
    o.id,
    o.order_no AS "orderNumber",
    o.customer_id AS "customerId",
    o.status,
    o.payment_status AS "paymentStatus",
    o.delivery_date AS "deliveryDate",
    o.total_amount AS "totalAmount",
    o.created_by AS "createdBy",
    o.created_at AS "createdAt",
    c.id AS "customerIdFull",
    c.name AS "customerName",
    c.phone AS "customerPhone",
    p.mode AS "paymentMode"
  FROM orders o
  LEFT JOIN customers c ON c.id = o.customer_id
  LEFT JOIN payments p ON p.order_id = o.id
  WHERE o.id = $1
`;
```

### **2. Backend - New Dashboard Endpoint**

Create `backend/src/modules/dashboard/dashboard.routes.ts`:
```typescript
import { Router } from 'express';
import { getDashboardStatsController } from './dashboard.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.get('/stats', authMiddleware, getDashboardStatsController);

export default router;
```

Create `backend/src/modules/dashboard/dashboard.service.ts`:
```typescript
export async function getDashboardStats() {
  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const previousMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

  const statsQuery = `
    WITH current_month AS (
      SELECT 
        COUNT(*)::int as total_orders,
        COUNT(*) FILTER (WHERE status NOT IN ('delivered', 'cancelled'))::int as pending_orders,
        COALESCE(SUM(total_amount) FILTER (WHERE payment_status = 'paid'), 0) as revenue
      FROM orders
      WHERE created_at >= $1
    ),
    previous_month AS (
      SELECT 
        COUNT(*)::int as total_orders,
        COALESCE(SUM(total_amount) FILTER (WHERE payment_status = 'paid'), 0) as revenue
      FROM orders
      WHERE created_at >= $2 AND created_at <= $3
    ),
    customer_stats AS (
      SELECT
        COUNT(*)::int as total_customers,
        COUNT(*) FILTER (WHERE created_at >= $1)::int as current_month_customers,
        COUNT(*) FILTER (WHERE created_at >= $2 AND created_at <= $3)::int as previous_month_customers
      FROM customers
    ),
    all_orders AS (
      SELECT COUNT(*)::int as total_all_orders,
             COALESCE(SUM(total_amount) FILTER (WHERE payment_status = 'paid'), 0) as total_all_revenue
      FROM orders
    )
    SELECT 
      cm.*,
      pm.total_orders as prev_month_orders,
      pm.revenue as prev_month_revenue,
      cs.*,
      ao.*
    FROM current_month cm, previous_month pm, customer_stats cs, all_orders ao
  `;

  const result = await db.query(statsQuery, [
    currentMonthStart.toISOString(),
    previousMonthStart.toISOString(),
    previousMonthEnd.toISOString(),
  ]);

  const stats = result.rows[0];

  // Get recent orders
  const recentOrdersQuery = `
    SELECT 
      o.id,
      o.order_no AS "orderNumber",
      o.customer_id AS "customerId",
      o.status,
      o.payment_status AS "paymentStatus",
      o.total_amount AS "totalAmount",
      o.created_at AS "createdAt",
      c.name AS "customerName",
      c.phone AS "customerPhone"
    FROM orders o
    LEFT JOIN customers c ON c.id = o.customer_id
    ORDER BY o.created_at DESC
    LIMIT 8
  `;

  const recentOrders = await db.query(recentOrdersQuery);

  return {
    stats: {
      totalOrders: stats.total_all_orders,
      pendingOrders: stats.pending_orders,
      totalRevenue: parseFloat(stats.total_all_revenue),
      totalCustomers: stats.total_customers,
    },
    trends: {
      orders: calculateTrend(stats.total_orders, stats.prev_month_orders),
      revenue: calculateTrend(stats.revenue, stats.prev_month_revenue),
      customers: calculateTrend(stats.current_month_customers, stats.previous_month_customers),
    },
    recentOrders: recentOrders.rows,
  };
}

function calculateTrend(current: number, previous: number) {
  if (previous === 0) return { value: current > 0 ? 100 : 0, isPositive: true };
  const change = Math.round(((current - previous) / previous) * 100);
  return { value: Math.abs(change), isPositive: change >= 0 };
}
```

### **3. Frontend - Update Dashboard Page**

Replace the entire `fetchData` function in `frontend-v2/src/pages/Dashboard.tsx`:
```typescript
const fetchData = async () => {
  if (!user || !role) return;

  try {
    // Single API call to get all dashboard data
    const response = await apiClient.get('/dashboard/stats');
    const { stats, trends, recentOrders } = response.data.data;

    setStats(stats);
    setTrends(trends);
    setRecentOrders(recentOrders);
  } catch (error) {
    // Error handled silently
  } finally {
    setIsLoading(false);
  }
};
```

---

## **📝 TESTING CHECKLIST**

After implementing changes:

- [ ] Dashboard loads in < 2 seconds with 10,000 orders
- [ ] Reports page loads in < 2 seconds
- [ ] Orders list shows customer names without extra calls
- [ ] Order details view shows all data in single API call
- [ ] Payments page loads without N+1 queries
- [ ] All existing functionality works as before
- [ ] No console errors in browser
- [ ] Database indexes are applied
- [ ] API response times logged and measured

---

## **🎓 LESSONS LEARNED**

1. **Always paginate on backend, never fetch all records**
2. **Use SQL JOINs instead of multiple queries**
3. **Aggregate data on database level, not client-side**
4. **Watch for N+1 query patterns in loops**
5. **Profile page load times in development**

---

**Report Generated By:** GitHub Copilot (Claude Sonnet 4.5)  
**Next Steps:** Review with team and prioritize implementation phases
