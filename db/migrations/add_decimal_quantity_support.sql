-- ============================================================================
-- Decimal Quantity Support Migration
-- Created: March 15, 2026
-- Purpose: Change quantity column from INTEGER to NUMERIC to support decimal values
-- 
-- Run with: psql -U your_username -d laundry_box -f add_decimal_quantity_support.sql
-- ============================================================================

\echo 'Starting decimal quantity migration...'
\echo ''

-- ============================================================================
-- PHASE 1: Alter order_items table
-- ============================================================================

\echo 'Phase 1: Changing quantity column type from INTEGER to NUMERIC(10,2)...'

BEGIN;

-- Change quantity column from INTEGER to NUMERIC(10,2)
-- This allows up to 8 digits before decimal and 2 digits after (e.g., 12345678.99)
-- Existing integer values will be automatically converted to NUMERIC
ALTER TABLE order_items 
  ALTER COLUMN quantity TYPE NUMERIC(10,2);

-- Update the check constraint to allow positive decimal values
-- First drop the old constraint
ALTER TABLE order_items 
  DROP CONSTRAINT IF EXISTS order_items_quantity_check;

-- Add new constraint that allows decimal values > 0
ALTER TABLE order_items 
  ADD CONSTRAINT order_items_quantity_check CHECK (quantity > 0);

COMMIT;

\echo ''
\echo '✓ Quantity column successfully changed to NUMERIC(10,2)'
\echo ''
\echo 'Migration completed successfully!'
\echo 'Quantity now supports decimal values like 1.5, 2.25, etc.'
