# Desafio Full Cycle: EDA, microsserviço Balances (consumidor Kafka)

Ecossistema orientado a eventos com dois microsserviços:

- **Wallet Core** (Go, porta `8080`): base [devfullcycle/fc-eda](https://github.com/devfullcycle/fc-eda). Cria clientes, contas e transações. A cada transação, publica o evento `BalanceUpdated` no tópico Kafka `balances`.
- **Balances** (Node.js, porta `3003`): pasta [`balances/`](balances/). Consome o tópico `balances`, grava o saldo atualizado de cada conta no seu próprio MySQL e expõe `GET /balances/{account_id}`.

```
POST /transactions ──► Wallet Core ──► wallet-db (MySQL)
                           │
                           └─ evento BalanceUpdated ──► Kafka (tópico "balances")
                                                            │
GET /balances/{id} ◄── Balances ◄── balances-db (MySQL) ◄───┘
```

## Como executar

Pré-requisito: Docker com Docker Compose.

```bash
docker compose up -d
```

O comando sobe e prepara tudo sozinho, sem nenhum script manual:

| Serviço | O que faz |
|---|---|
| `zookeeper`, `kafka` | Broker Kafka |
| `kafka-init` | Cria os tópicos `transactions` e `balances` e encerra |
| `mysql` (wallet-db) | Banco do Wallet Core; roda as migrations e os seeds de `docker/wallet-db/` |
| `goapp` (walletcore) | Wallet Core, compilado na imagem, porta 8080 |
| `balances-db` | Banco do Balances; roda as migrations e os seeds de `docker/balances-db/` |
| `balances` | Microsserviço Balances, porta 3003 |

Os healthchecks garantem a ordem: os serviços só sobem depois que o banco deles está pronto e os tópicos foram criados. A primeira subida baixa as imagens e compila o Wallet Core, então leva alguns minutos.

Para acompanhar:

```bash
docker compose ps
docker compose logs -f balances
```

## Dados de exemplo (seeds)

Os dois bancos já começam com as mesmas contas:

| Conta | Cliente | Saldo inicial |
|---|---|---|
| `a1a1b2c3-0000-4000-8000-000000000001` | John Doe | 1000 |
| `a1a1b2c3-0000-4000-8000-000000000002` | Jane Doe | 500 |

## Testando

O arquivo [`api.http`](api.http) tem as chamadas prontas (extensão REST Client do VS Code ou HTTP Client do IntelliJ). O mesmo fluxo com `curl`:

```bash
# saldo atual (1000)
curl http://localhost:3003/balances/a1a1b2c3-0000-4000-8000-000000000001

# transfere 100 da conta 1 para a conta 2 no Wallet Core
curl -X POST http://localhost:8080/transactions \
  -H "Content-Type: application/json" \
  -d '{"account_id_from":"a1a1b2c3-0000-4000-8000-000000000001","account_id_to":"a1a1b2c3-0000-4000-8000-000000000002","amount":100}'

# saldo atualizado pelo consumidor (900)
curl http://localhost:3003/balances/a1a1b2c3-0000-4000-8000-000000000001
```

Resposta do Balances:

```json
{ "account_id": "a1a1b2c3-0000-4000-8000-000000000001", "balance": 900, "updated_at": "2026-11-30T14:43:41.000Z" }
```

Uma conta que não existe retorna `404`.

## Painel do Kafka (opcional)

O Confluent Control Center ficou atrás de um profile porque é pesado (mais de 1 GB de RAM) e não é necessário para o fluxo:

```bash
docker compose --profile monitoring up -d
```

Depois acesse http://localhost:9021.

## Parar e limpar

```bash
docker compose down        # para os containers
docker compose down -v     # para e apaga os bancos (na próxima subida, migrations e seeds rodam de novo)
```

## O que foi alterado no Wallet Core

- `Dockerfile`: compila e executa o Wallet Core (antes o container só ficava parado com `tail -f`).
- `docker/wallet-db/`: migrations (`clients`, `accounts`, `transactions`) e seeds, executados automaticamente pelo MySQL.
- `docker-compose.yaml`: adiciona o Balances e o banco dele, o `kafka-init`, healthchecks e a ordem de inicialização; os bancos não expõem porta no host, para não conflitar com um MySQL local.
