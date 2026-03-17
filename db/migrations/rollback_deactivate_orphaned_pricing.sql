-- ============================================================================
-- Rollback Migration: Deactivate Orphaned Pricing
-- Description: This rollback is informational only. Once pricing is deactivated,
--              it requires manual review to determine which entries should be 
--              reactivated. This is intentional to prevent accidental reactivation
--              of invalid pricing combinations.
-- Date: 2026-03-16
-- ============================================================================

-- WARNING: Manual review required
-- You cannot automatically rollback this migration because it's not clear
-- which pricing entries were intentionally deactivated vs. automatically
-- deactivated due to orphaned items/services.
--
-- To reactivate specific pricing entries, use:
-- UPDATE price_list SET is_active = true WHERE id = '<specific_price_id>';
--
-- To find potentially affected entries, use:
SELECT 
  pl.id,
  pl.item_id,
  pl.service_id,
  pl.price,
  ic.name AS item_name,
  ic.is_active AS item_active,
  sc.name AS service_name,
  sc.is_active AS service_active,
  pl.created_at
FROM price_list pl
LEFT JOIN item_catalog ic ON pl.item_id = ic.id
LEFT JOIN service_catalog sc ON pl.service_id = sc.id
WHERE pl.is_active = false
  AND (ic.is_active = false OR sc.is_active = false)
ORDER BY pl.created_at DESC;
