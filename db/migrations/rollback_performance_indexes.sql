-- ============================================================================
-- Rollback Performance Indexes Migration
-- Created: January 9, 2026
-- Purpose: Remove performance indexes if needed
-- 
-- Run with: psql -U your_username -d laundry_box -f rollback_performance_indexes.sql
-- ============================================================================

\echo 'Starting index removal...'
\echo ''
\echo 'WARNING: This will remove performance indexes and may slow down queries.'
\echo 'Press Ctrl+C to cancel, or any key to continue...'
\prompt 'Continue? (yes/no)' confirm

-- Only proceed if user confirms
\if :confirm = 'yes'

  \echo ''
  \echo 'Removing performance indexes...'

  -- Phase 1: Critical Indexes
  \echo '  Dropping idx_orders_created_at_status_payment...'
  DROP INDEX CONCURRENTLY IF EXISTS idx_orders_created_at_status_payment;

  \echo '  Dropping idx_orders_payment_created...'
  DROP INDEX CONCURRENTLY IF EXISTS idx_orders_payment_created;

  \echo '  Dropping idx_order_items_item_service...'
  DROP INDEX CONCURRENTLY IF EXISTS idx_order_items_item_service;

  \echo '  Dropping idx_customers_created_at...'
  DROP INDEX CONCURRENTLY IF EXISTS idx_customers_created_at;

  -- Phase 2: Additional Indexes
  \echo '  Dropping idx_audit_logs_action_created...'
  DROP INDEX CONCURRENTLY IF EXISTS idx_audit_logs_action_created;

  \echo '  Dropping idx_orders_delivery_status...'
  DROP INDEX CONCURRENTLY IF EXISTS idx_orders_delivery_status;

  \echo '  Dropping idx_order_items_covering...'
  DROP INDEX CONCURRENTLY IF EXISTS idx_order_items_covering;

  -- Phase 3: Catalog Indexes
  \echo '  Dropping idx_item_catalog_active_name...'
  DROP INDEX CONCURRENTLY IF EXISTS idx_item_catalog_active_name;

  \echo '  Dropping idx_service_catalog_active_name...'
  DROP INDEX CONCURRENTLY IF EXISTS idx_service_catalog_active_name;

  \echo ''
  \echo '✅ All performance indexes removed!'
  \echo ''

\else
  \echo ''
  \echo 'Rollback cancelled.'
  \echo ''
\endif
