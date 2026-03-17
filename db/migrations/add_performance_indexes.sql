-- ============================================================================
-- Performance Indexes Migration
-- Created: January 9, 2026
-- Purpose: Add strategic indexes to optimize query performance
-- 
-- Run with: psql -U your_username -d laundry_box -f add_performance_indexes.sql
-- ============================================================================

-- Note: Using CONCURRENTLY to avoid locking tables during index creation
-- This allows normal operations to continue during index build

\echo 'Starting index creation...'
\echo ''

-- ============================================================================
-- PHASE 1: CRITICAL INDEXES (High Impact)
-- ============================================================================

\echo 'Phase 1: Creating critical performance indexes...'

-- 1. Orders: Composite index for list queries with filtering and sorting
-- Used by: Dashboard recent orders, Orders page pagination
-- Pattern: WHERE created_at >= ? AND status = ? AND payment_status = ? ORDER BY created_at DESC
\echo '  Creating idx_orders_created_at_status_payment...'
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_created_at_status_payment 
  ON orders(created_at DESC, status, payment_status);

-- 2. Orders: Payment status with date for revenue calculations
-- Used by: Dashboard stats, Reports summary
-- Pattern: WHERE payment_status = 'paid' AND created_at >= ?
\echo '  Creating idx_orders_payment_created...'
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_payment_created 
  ON orders(payment_status, created_at DESC);

-- 3. Order Items: Item and service combination for analytics
-- Used by: Popular items/services reports, price lookups
-- Pattern: WHERE item_id = ? AND service_id = ?
\echo '  Creating idx_order_items_item_service...'
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_order_items_item_service 
  ON order_items(item_id, service_id);

-- 4. Customers: Created date for growth tracking
-- Used by: Dashboard customer stats, Monthly reports
-- Pattern: WHERE created_at >= ?
\echo '  Creating idx_customers_created_at...'
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_customers_created_at 
  ON customers(created_at DESC);

\echo 'Phase 1 complete!'
\echo ''

-- ============================================================================
-- PHASE 2: ADDITIONAL INDEXES (Medium Impact - Optional)
-- ============================================================================

\echo 'Phase 2: Creating additional performance indexes...'

-- 5. Audit Logs: Action type with timestamp
-- Used by: Audit page filtering by action
-- Pattern: WHERE action = ? ORDER BY created_at DESC
\echo '  Creating idx_audit_logs_action_created...'
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_audit_logs_action_created 
  ON audit_logs(action, created_at DESC);

-- 6. Orders: Partial index for pending deliveries only
-- Used by: Delivery schedule queries (future feature)
-- Pattern: WHERE delivery_date = ? AND status NOT IN ('delivered', 'cancelled')
\echo '  Creating idx_orders_delivery_status (partial index)...'
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_delivery_status 
  ON orders(delivery_date, status) 
  WHERE status NOT IN ('delivered', 'cancelled');

-- 7. Order Items: Covering index for order details
-- Used by: Order details page, receipt printing
-- Benefit: Index-only scan without table access
\echo '  Creating idx_order_items_covering...'
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_order_items_covering 
  ON order_items(order_id) 
  INCLUDE (item_id, service_id, quantity, unit_price, line_total);

\echo 'Phase 2 complete!'
\echo ''

-- ============================================================================
-- PHASE 3: CATALOG INDEXES (Low Priority - Optional)
-- ============================================================================

\echo 'Phase 3: Creating catalog performance indexes...'

-- 8. Item Catalog: Active items with name sorting
-- Used by: Dropdown lists, active item filtering
\echo '  Creating idx_item_catalog_active_name...'
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_item_catalog_active_name 
  ON item_catalog(is_active, name);

-- 9. Service Catalog: Active services with name sorting
-- Used by: Dropdown lists, active service filtering
\echo '  Creating idx_service_catalog_active_name...'
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_service_catalog_active_name 
  ON service_catalog(is_active, name);

\echo 'Phase 3 complete!'
\echo ''

-- ============================================================================
-- ANALYZE TABLES (Update Statistics)
-- ============================================================================

\echo 'Analyzing tables to update query planner statistics...'

ANALYZE orders;
ANALYZE order_items;
ANALYZE customers;
ANALYZE audit_logs;
ANALYZE item_catalog;
ANALYZE service_catalog;

\echo ''
\echo '✅ All indexes created successfully!'
\echo ''

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

\echo 'Index verification:'
\echo ''

-- Show all indexes on orders table
\echo 'Orders table indexes:'
SELECT 
  indexname,
  indexdef
FROM pg_indexes 
WHERE tablename = 'orders' 
  AND schemaname = 'public'
ORDER BY indexname;

\echo ''

-- Show index sizes
\echo 'Index sizes:'
SELECT
  tablename,
  indexname,
  pg_size_pretty(pg_relation_size(indexrelid)) as index_size
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
  AND tablename IN ('orders', 'order_items', 'customers', 'audit_logs')
ORDER BY pg_relation_size(indexrelid) DESC;

\echo ''
\echo 'Migration complete! Monitor index usage with:'
\echo '  SELECT * FROM pg_stat_user_indexes WHERE schemaname = ''public'';'
\echo ''
