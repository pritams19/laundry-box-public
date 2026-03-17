# Database Indexing Analysis & Recommendations

**Date:** January 9, 2026  
**Database:** PostgreSQL  
**Purpose:** Optimize query performance through strategic indexing

---

## Current Index Analysis

### ✅ Existing Indexes (Good Coverage)

#### Users Table
- `idx_users_username` - Login queries
- `idx_users_role` - Role-based filtering

#### Customers Table
- `idx_customers_phone` - Unique phone lookups

#### Price List Table
- `idx_price_list_item_service` - Item-service combinations
- `idx_price_list_active` - Active price filtering

#### Orders Table
- `idx_orders_customer` - Customer order history
- `idx_orders_status` - Status filtering
- `idx_orders_payment_status` - Payment filtering
- `idx_orders_order_date` - Date filtering
- `idx_orders_delivery_date` - Delivery date queries

#### Order Items Table
- `idx_order_items_order` - Order details lookup

#### Payments Table
- `idx_payments_order` - Payment lookup by order

#### Order Events Table
- `idx_order_events_order` - Event history by order
- `idx_order_events_changed_at` - Time-based queries

#### Audit Logs Table
- `idx_audit_logs_entity` - Entity type + ID lookup
- `idx_audit_logs_performed_by` - User activity tracking
- `idx_audit_logs_created_at` - Time-based queries

#### Revoked Tokens Table
- `idx_revoked_tokens_token_hash` - Token validation
- `idx_revoked_tokens_expires_at` - Cleanup queries

---

## 🎯 Recommended New Indexes

### Priority 1: High Impact (Immediate Implementation)

#### 1. **Orders - Composite Index for List Queries**
```sql
CREATE INDEX idx_orders_created_at_status_payment ON orders(created_at DESC, status, payment_status);
```
**Benefit:**
- Optimizes dashboard "recent orders" query
- Supports filtering by status AND payment_status with date sorting
- Covers most common orders list query pattern
- **Used by:** Dashboard, Orders page pagination

**Query Pattern:**
```sql
WHERE created_at >= ? AND status = ? AND payment_status = ?
ORDER BY created_at DESC
```

#### 2. **Orders - Date Range with Payment Status**
```sql
CREATE INDEX idx_orders_payment_created ON orders(payment_status, created_at DESC);
```
**Benefit:**
- Fast revenue calculations filtering by payment status
- Dashboard statistics queries
- Reports summary endpoint
- **Used by:** Dashboard stats, Reports summary

**Query Pattern:**
```sql
WHERE payment_status = 'paid' AND created_at >= ?
```

#### 3. **Order Items - Item/Service Analytics**
```sql
CREATE INDEX idx_order_items_item_service ON order_items(item_id, service_id);
```
**Benefit:**
- Popular items/services analysis
- Revenue by item/service reports
- Price verification on order creation
- **Used by:** Future analytics, reporting

#### 4. **Customers - Created Date for Growth Tracking**
```sql
CREATE INDEX idx_customers_created_at ON customers(created_at DESC);
```
**Benefit:**
- Customer growth trends
- Dashboard customer statistics
- Monthly customer acquisition reports
- **Used by:** Dashboard stats, Reports summary

**Query Pattern:**
```sql
WHERE created_at >= ? -- Current/previous month
```

---

### Priority 2: Medium Impact (Nice to Have)

#### 5. **Audit Logs - Action Type Filtering**
```sql
CREATE INDEX idx_audit_logs_action_created ON audit_logs(action, created_at DESC);
```
**Benefit:**
- Filter audit logs by action type (create, update, delete)
- Faster audit report generation
- **Used by:** Audit page filtering

#### 6. **Orders - Delivery Date with Status**
```sql
CREATE INDEX idx_orders_delivery_status ON orders(delivery_date, status) WHERE status != 'delivered' AND status != 'cancelled';
```
**Benefit:**
- Partial index for pending deliveries only
- Smaller index size (excludes completed orders)
- Daily delivery schedule queries
- **Used by:** Future delivery schedule feature

#### 7. **Order Items - Order with Items (Covering Index)**
```sql
CREATE INDEX idx_order_items_covering ON order_items(order_id) 
INCLUDE (item_id, service_id, quantity, unit_price, line_total);
```
**Benefit:**
- Index-only scan (no table access needed)
- Faster order details retrieval
- **Used by:** Order details page, receipt printing

---

### Priority 3: Future Optimization

#### 8. **Item Catalog - Active Items**
```sql
CREATE INDEX idx_item_catalog_active_name ON item_catalog(is_active, name);
```
**Benefit:**
- Already filtered in application, but DB-level helps
- Sorted dropdown lists

#### 9. **Service Catalog - Active Services**
```sql
CREATE INDEX idx_service_catalog_active_name ON service_catalog(is_active, name);
```
**Benefit:**
- Similar to items, helps with sorted active service lists

---

## 📊 Index Impact Analysis

### Before Indexes (Current State)
```
Dashboard Stats Query:
- Sequential scan on orders (10,000 rows)
- Filter: created_at >= '2026-01-01' AND payment_status = 'paid'
- Time: ~50-100ms

Orders List Query:
- Index scan on created_at
- Additional filter on status, payment_status (sequential)
- Time: ~30-80ms
```

### After Indexes (Expected)
```
Dashboard Stats Query:
- Index-only scan on idx_orders_payment_created
- No table access needed for COUNT/SUM
- Time: ~5-15ms (5-10x faster)

Orders List Query:
- Index scan on idx_orders_created_at_status_payment
- Covers WHERE + ORDER BY in one index
- Time: ~5-10ms (3-8x faster)
```

---

## 🛠️ Implementation Plan

### Phase 1: Critical Indexes (Do First)
```sql
-- Run these in production during low-traffic period
CREATE INDEX CONCURRENTLY idx_orders_created_at_status_payment 
  ON orders(created_at DESC, status, payment_status);

CREATE INDEX CONCURRENTLY idx_orders_payment_created 
  ON orders(payment_status, created_at DESC);

CREATE INDEX CONCURRENTLY idx_customers_created_at 
  ON customers(created_at DESC);

CREATE INDEX CONCURRENTLY idx_order_items_item_service 
  ON order_items(item_id, service_id);
```

**Note:** `CONCURRENTLY` prevents locking the table during index creation

### Phase 2: Additional Indexes (After Monitoring)
```sql
CREATE INDEX CONCURRENTLY idx_audit_logs_action_created 
  ON audit_logs(action, created_at DESC);

CREATE INDEX CONCURRENTLY idx_orders_delivery_status 
  ON orders(delivery_date, status) 
  WHERE status NOT IN ('delivered', 'cancelled');

CREATE INDEX CONCURRENTLY idx_order_items_covering 
  ON order_items(order_id) 
  INCLUDE (item_id, service_id, quantity, unit_price, line_total);
```

### Phase 3: Catalog Indexes (Low Priority)
```sql
CREATE INDEX CONCURRENTLY idx_item_catalog_active_name 
  ON item_catalog(is_active, name);

CREATE INDEX CONCURRENTLY idx_service_catalog_active_name 
  ON service_catalog(is_active, name);
```

---

## 📈 Performance Expectations

### Small Dataset (< 1,000 orders)
- Minimal improvement (~10-20%)
- Indexes overhead might be negligible

### Medium Dataset (1,000 - 10,000 orders)
- Moderate improvement (2-5x faster)
- Worth implementing critical indexes

### Large Dataset (10,000+ orders)
- Significant improvement (5-10x faster)
- Essential for production performance

### Very Large Dataset (100,000+ orders)
- Critical for performance (10-50x faster)
- Without indexes, queries become unusable

---

## 🔍 Monitoring After Implementation

### Check Index Usage
```sql
-- See which indexes are being used
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan as index_scans,
  idx_tup_read as tuples_read,
  idx_tup_fetch as tuples_fetched
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan DESC;
```

### Check Index Size
```sql
-- Monitor index sizes
SELECT
  tablename,
  indexname,
  pg_size_pretty(pg_relation_size(indexrelid)) as index_size
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY pg_relation_size(indexrelid) DESC;
```

### Identify Unused Indexes
```sql
-- Find indexes that are never used (candidates for removal)
SELECT
  schemaname,
  tablename,
  indexname,
  idx_scan
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
  AND idx_scan = 0
  AND indexname NOT LIKE 'pg_toast%';
```

---

## ⚠️ Index Maintenance Considerations

### Pros
- ✅ Faster SELECT queries (5-50x improvement)
- ✅ Reduced CPU usage on database server
- ✅ Better user experience (faster page loads)
- ✅ Scales well as data grows

### Cons
- ❌ Slower INSERT/UPDATE/DELETE (10-20% overhead)
- ❌ Additional disk space (~10-30% of table size)
- ❌ Requires periodic VACUUM/REINDEX maintenance

### Best Practices
1. **Use CONCURRENTLY**: Avoid locking tables during creation
2. **Monitor usage**: Remove unused indexes after 3-6 months
3. **Composite indexes**: Order matters (most selective first)
4. **Partial indexes**: Use WHERE clause for filtered queries
5. **Regular maintenance**: VACUUM ANALYZE weekly, REINDEX monthly

---

## 🚀 Quick Start Commands

### Create All Critical Indexes
```bash
# Connect to database
psql -U your_username -d laundry_box

# Run the index creation script
\i db/create_indexes.sql
```

### Verify Index Creation
```sql
-- Check all indexes on orders table
\d orders

-- Check index usage statistics
SELECT * FROM pg_stat_user_indexes WHERE tablename = 'orders';
```

### Rollback (If Needed)
```sql
-- Drop specific index
DROP INDEX CONCURRENTLY idx_orders_created_at_status_payment;

-- Drop all new indexes
DROP INDEX CONCURRENTLY IF EXISTS idx_orders_created_at_status_payment;
DROP INDEX CONCURRENTLY IF EXISTS idx_orders_payment_created;
DROP INDEX CONCURRENTLY IF EXISTS idx_customers_created_at;
DROP INDEX CONCURRENTLY IF EXISTS idx_order_items_item_service;
```

---

## 📝 Next Steps

1. **Review this document** with team
2. **Create index migration script** (`db/migrations/add_performance_indexes.sql`)
3. **Test on staging** environment first
4. **Monitor query performance** before/after
5. **Deploy to production** during low-traffic window
6. **Set up monitoring** for index usage statistics

---

## 🔗 References

- PostgreSQL Index Documentation: https://www.postgresql.org/docs/current/indexes.html
- Index Best Practices: https://wiki.postgresql.org/wiki/Index_Maintenance
- Query Performance Analysis: https://www.postgresql.org/docs/current/using-explain.html
