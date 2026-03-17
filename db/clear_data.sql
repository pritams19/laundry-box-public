-- Clear all data from tables except users
-- Run these in order due to foreign key constraints

-- Clear audit logs first (references everything)
TRUNCATE TABLE audit_logs CASCADE;

-- Clear order events (references orders)
TRUNCATE TABLE order_events CASCADE;

-- Clear payments (references orders)
TRUNCATE TABLE payments CASCADE;

-- Clear order_items and orders (references customers, items, services)
TRUNCATE TABLE order_items CASCADE;
TRUNCATE TABLE orders CASCADE;

-- Reset order number sequence
ALTER SEQUENCE orders_order_no_seq RESTART WITH 1;

-- Clear pricing (references items and services)
TRUNCATE TABLE price_list CASCADE;

-- Clear items and services
TRUNCATE TABLE item_catalog CASCADE;
TRUNCATE TABLE service_catalog CASCADE;

-- Clear customers
TRUNCATE TABLE customers CASCADE;

-- Clear revoked tokens
TRUNCATE TABLE revoked_tokens CASCADE;

-- Users table is NOT cleared
-- TRUNCATE TABLE users CASCADE; -- DO NOT RUN THIS

SELECT 'All tables cleared except users' AS status;
