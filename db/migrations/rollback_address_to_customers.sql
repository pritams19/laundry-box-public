-- Rollback: Remove address field from customers table
-- Date: 2026-01-12
-- Description: Removes the address column from customers table

-- Remove address column
ALTER TABLE customers
DROP COLUMN IF EXISTS address;
