-- ============================================================================
-- Migration: Deactivate Orphaned Pricing
-- Description: Deactivates pricing entries where the associated item or service
--              has been soft-deleted (is_active = false)
-- Date: 2026-03-16
-- ============================================================================

-- Deactivate pricing where the item is inactive
UPDATE price_list
SET is_active = false
WHERE is_active = true
  AND item_id IN (
    SELECT id FROM item_catalog WHERE is_active = false
  );

-- Deactivate pricing where the service is inactive
UPDATE price_list
SET is_active = false
WHERE is_active = true
  AND service_id IN (
    SELECT id FROM service_catalog WHERE is_active = false
  );

-- Show summary of affected records
SELECT 
  'Orphaned pricing entries deactivated' AS message,
  COUNT(*) AS total_entries
FROM price_list
WHERE is_active = false
  AND (
    item_id IN (SELECT id FROM item_catalog WHERE is_active = false)
    OR
    service_id IN (SELECT id FROM service_catalog WHERE is_active = false)
  );
