const express = require("express");
const db = require("./db");
const { startConsumer } = require("./consumer");

const port = Number(process.env.PORT) || 3003;

async function main() {
  await db.connect();

  const app = express();

  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.get("/balances/:account_id", async (req, res) => {
    try {
      const row = await db.findBalance(req.params.account_id);
      if (!row) {
        return res.status(404).json({ error: "account not found" });
      }
      return res.json({
        account_id: row.account_id,
        balance: Number(row.balance),
        updated_at: row.updated_at,
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "internal error" });
    }
  });

  app.listen(port, () => console.log(`[api] Balances rodando na porta ${port}`));

  await startConsumer();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
