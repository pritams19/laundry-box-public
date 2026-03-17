-- ============================================================================
-- Rollback Decimal Quantity Support Migration
-- Created: March 15, 2026
-- Purpose: Revert quantity column from NUMERIC back to INTEGER
-- 
-- ⚠️  WARNING: This will truncate any decimal values to integers!
--     For example: 1.5 will become 2 (rounded), 2.7 will become 3
-- 
-- Run with: psql -U your_username -d laundry_box -f rollback_decimal_quantity_support.sql
-- ============================================================================

\echo 'Starting rollback of decimal quantity migration...'
\echo ''
\echo '⚠️  WARNING: Decimal values will be rounded to nearest integer!'
\echo ''

-- ============================================================================
-- PHASE 1: Revert order_items table
-- ============================================================================

\echo 'Phase 1: Reverting quantity column type from NUMERIC to INTEGER...'

BEGIN;

-- Check if there are any decimal quantities that will be affected
DO $$
DECLARE
  decimal_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO decimal_count
  FROM order_items
  WHERE quantity != FLOOR(quantity);
  
  IF decimal_count > 0 THEN
    RAISE NOTICE 'Found % order items with decimal quantities that will be rounded', decimal_count;
  ELSE
    RAISE NOTICE 'No decimal quantities found - safe to rollback';
  END IF;
END $$;

-- Drop the current check constraint
ALTER TABLE order_items 
  DROP CONSTRAINT IF EXISTS order_items_quantity_check;

-- Change quantity column from NUMERIC back to INTEGER
-- USING clause rounds decimal values to nearest integer
ALTER TABLE order_items 
  ALTER COLUMN quantity TYPE INTEGER USING ROUND(quantity);

-- Restore the original check constraint for integer values
ALTER TABLE order_items 
  ADD CONSTRAINT order_items_quantity_check CHECK (quantity > 0);

COMMIT;

\echo ''
\echo '✓ Quantity column successfully reverted to INTEGER'
\echo ''
\echo 'Rollback completed successfully!'
\echo 'Quantity is back to integer-only values.'
