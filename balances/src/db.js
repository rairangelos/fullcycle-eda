const mysql = require("mysql2/promise");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let pool;

async function connect(retries = 30, delayMs = 2000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const p = mysql.createPool({
        host: process.env.DB_HOST || "balances-db",
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "root",
        database: process.env.DB_NAME || "balances",
        waitForConnections: true,
        connectionLimit: 10,
        decimalNumbers: true,
      });
      await p.query("SELECT 1");
      pool = p;
      return pool;
    } catch (err) {
      console.log(`[db] aguardando MySQL (${attempt}/${retries}): ${err.code || err.message}`);
      await sleep(delayMs);
    }
  }
  throw new Error("Nao foi possivel conectar ao MySQL do Balances");
}

async function upsertBalance(accountId, balance) {
  await pool.query(
    `INSERT INTO balances (account_id, balance, updated_at)
     VALUES (?, ?, NOW())
     ON DUPLICATE KEY UPDATE balance = VALUES(balance), updated_at = VALUES(updated_at)`,
    [accountId, balance]
  );
}

async function findBalance(accountId) {
  const [rows] = await pool.query(
    "SELECT account_id, balance, updated_at FROM balances WHERE account_id = ?",
    [accountId]
  );
  return rows[0] || null;
}

module.exports = { connect, upsertBalance, findBalance };
