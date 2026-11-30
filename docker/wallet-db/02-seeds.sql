-- Dados ficticios do Wallet Core.
-- Os mesmos ids de conta e saldos estao no seed do banco do Balances (docker/balances-db/02-seeds.sql).
USE wallet;

INSERT INTO clients (id, name, email, created_at) VALUES
  ('c1a1b2c3-0000-4000-8000-000000000001', 'John Doe', 'john@example.com', NOW()),
  ('c1a1b2c3-0000-4000-8000-000000000002', 'Jane Doe', 'jane@example.com', NOW());

INSERT INTO accounts (id, client_id, balance, created_at) VALUES
  ('a1a1b2c3-0000-4000-8000-000000000001', 'c1a1b2c3-0000-4000-8000-000000000001', 1000.00, NOW()),
  ('a1a1b2c3-0000-4000-8000-000000000002', 'c1a1b2c3-0000-4000-8000-000000000002', 500.00, NOW());
