-- Migration: Add address field to customers table
-- Date: 2026-01-12
-- Description: Adds an optional address column to store customer delivery/billing addresses

-- Add address column
ALTER TABLE customers
ADD COLUMN address TEXT;

-- Add comment to column
COMMENT ON COLUMN customers.address IS 'Customer delivery/billing address';
