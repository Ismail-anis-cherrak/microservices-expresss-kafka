# Microservices Project (Express + KafkaJS + MongoDB)

A complete local-ready microservices application with:
- `user-service` (Express REST + MongoDB + Kafka producer/consumer)
- `order-service` (Express REST + MongoDB + Kafka producer)
- `email-service` (Kafka consumer only)
- shared event constants in `constants/events.js`

## Project structure

```text
/microservices-project
  /constants/events.js
  /user-service
  /order-service
  /email-service
  docker-compose.yml
  README.md
```

## Event topics

Defined centrally in `constants/events.js`:
- `user-created`
- `order-created`

## How event flow works

1. `POST /api/users` in `user-service` stores user and publishes `user-created`.
2. `POST /api/orders` in `order-service` stores order and publishes `order-created`.
3. `email-service` consumes both topics and logs simulated emails.
4. `user-service` also consumes `order-created` and increments `orderCount` using idempotency (`ProcessedEvent`) to avoid duplicate increments.

## Prerequisites

- Node.js 20+ (LTS)
- Docker + Docker Compose
- MongoDB running locally (for local npm-based runs)

## Local development (without Docker for services)

Use local MongoDB (`mongodb://localhost:27017`) and Kafka (`localhost:9092`).

1. Start Kafka + Zookeeper with Docker:

```bash
docker compose up -d zookeeper kafka kafka-init
```

2. Install dependencies:

```bash
cd user-service && npm install
cd ../order-service && npm install
cd ../email-service && npm install
```

3. Create env files from examples:

```bash
copy user-service\.env.example user-service\.env
copy order-service\.env.example order-service\.env
copy email-service\.env.example email-service\.env
```

4. Start services in separate terminals:

```bash
cd user-service && npm start
cd order-service && npm start
cd email-service && npm start
```

## Full Docker setup (Kafka + Mongo + all services)

```bash
docker compose up --build
```

Services:
- User API: `http://localhost:3001`
- Order API: `http://localhost:3002`
- Email service: background consumer (logs only)

## API testing (curl)

Create user:

```bash
curl -X POST http://localhost:3001/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com"}'
```

Create order:

```bash
curl -X POST http://localhost:3002/api/orders \
  -H "Content-Type: application/json" \
  -d '{"userId":"<USER_ID>","items":[{"name":"Book","quantity":2,"price":10}],"totalPrice":20}'
```

Health checks:

```bash
curl http://localhost:3001/health
curl http://localhost:3002/health
```

## Running tests

User service integration test:

```bash
cd user-service && npm test
```

Order service integration test:

```bash
cd order-service && npm test
```

Tests use `mongodb-memory-server` and mock Kafka producers.

## Order count update strategies

Current implementation uses Kafka event consumption in `user-service`:
- `user-service` subscribes to `order-created` and increments `orderCount`.
- This is eventually consistent and loosely coupled.

Alternative (REST call from `order-service` to `user-service`):
- `order-service` can call `PATCH /api/users/:id/order-count`.
- Simpler debugging, but tighter coupling and less resilient when user-service is down.

## Reliability and good practices included

- Environment-variable based config (`.env` files)
- Structured logging (`winston`)
- Graceful shutdown for Kafka/Mongo connections
- Validation and consistent error responses
- Consumer retry helper in email-service (`MAX_RETRIES`)
- Basic idempotency for duplicate Kafka events in user-service/email-service

## Notes

- If your local MongoDB is already running, local npm mode is enough.
- `docker-compose.yml` also includes MongoDB container for a fully isolated stack.
- Kafka topics are auto-created and also created explicitly by `kafka-init`.
