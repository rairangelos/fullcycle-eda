-- Dados ficticios do Balances: mesmas contas e saldos do seed do Wallet Core.
USE balances;

INSERT INTO balances (account_id, balance, updated_at) VALUES
  ('a1a1b2c3-0000-4000-8000-000000000001', 1000.00, NOW()),
  ('a1a1b2c3-0000-4000-8000-000000000002', 500.00, NOW());
