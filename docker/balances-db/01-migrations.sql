-- Migrations do microsservico Balances (executadas automaticamente pelo MySQL na primeira inicializacao)
USE balances;

CREATE TABLE IF NOT EXISTS balances (
  account_id VARCHAR(255) NOT NULL,
  balance DECIMAL(15, 2) NOT NULL,
  updated_at DATETIME NOT NULL,
  PRIMARY KEY (account_id)
);
