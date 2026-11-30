const { Kafka, logLevel } = require("kafkajs");
const { upsertBalance } = require("./db");

const kafka = new Kafka({
  clientId: "balances-service",
  brokers: (process.env.KAFKA_BROKERS || "kafka:29092").split(","),
  logLevel: logLevel.WARN,
  retry: { initialRetryTime: 1000, retries: 30 },
});

const topic = process.env.KAFKA_TOPIC || "balances";
const groupId = process.env.KAFKA_GROUP_ID || "balances-service";

// O Wallet Core publica no topico "balances" o evento serializado assim:
// {"Name":"BalanceUpdated","Payload":{"account_id_from":"...","account_id_to":"...",
//   "balance_account_id_from":100,"balance_account_id_to":200}}
async function handleMessage(rawValue) {
  let event;
  try {
    event = JSON.parse(rawValue);
  } catch (err) {
    console.error("[consumer] mensagem ignorada (JSON invalido):", rawValue);
    return;
  }

  if (event.Name !== "BalanceUpdated" || !event.Payload) {
    console.log("[consumer] evento ignorado:", event.Name);
    return;
  }

  const p = event.Payload;
  await upsertBalance(p.account_id_from, p.balance_account_id_from);
  await upsertBalance(p.account_id_to, p.balance_account_id_to);

  console.log(
    `[consumer] saldos atualizados: ${p.account_id_from}=${p.balance_account_id_from}, ` +
      `${p.account_id_to}=${p.balance_account_id_to}`
  );
}

async function startConsumer() {
  const consumer = kafka.consumer({ groupId });
  await consumer.connect();
  await consumer.subscribe({ topic, fromBeginning: true });
  await consumer.run({
    eachMessage: async ({ message }) => {
      await handleMessage(message.value.toString());
    },
  });
  console.log(`[consumer] escutando o topico "${topic}" (grupo "${groupId}")`);
  return consumer;
}

module.exports = { startConsumer, handleMessage };
