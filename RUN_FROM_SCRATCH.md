# Run From Scratch Guide

This guide runs the project end-to-end from a clean start.

## 1) Prerequisites

- Docker Desktop running
- Node.js 20+ installed
- Python 3.9+ installed
- Ports free: `2181`, `9092`, `27017`, `3001`, `3002`, `5173`

## 2) Open Project

```bash
cd d:\dev\microservices-express
```

## 3) Start Everything with Docker

This starts Zookeeper, Kafka, topic creation job, MongoDB, and all 3 services.

```bash
docker compose up -d --build
```

Check status:

```bash
docker compose ps
```

You should see these services up:
- `zookeeper`
- `kafka` (healthy)
- `mongo` (healthy)
- `user-service`
- `order-service`
- `email-service`

## 4) Quick Health Checks

```bash
curl.exe http://localhost:3001/health
curl.exe http://localhost:3002/health
```

Expected:

```json
{"status":"ok","service":"user-service"}
{"status":"ok","service":"order-service"}
```

## 5) Test APIs in Postman

Create a Postman Collection with these requests.

### Request 1: User Health
- Method: `GET`
- URL: `http://localhost:3001/health`

### Request 2: Order Health
- Method: `GET`
- URL: `http://localhost:3002/health`

### Request 3: Create User
- Method: `POST`
- URL: `http://localhost:3001/api/users`
- Headers: `Content-Type: application/json`
- Body (raw JSON):

```json
{
  "name": "Alice",
  "email": "alice@example.com"
}
```

Save returned `_id` as `userId` for next request.

### Request 4: Create Order
- Method: `POST`
- URL: `http://localhost:3002/api/orders`
- Headers: `Content-Type: application/json`
- Body (raw JSON):

```json
{
  "userId": "{{userId}}",
  "items": [
    { "name": "Book", "quantity": 2, "price": 10 }
  ],
  "totalPrice": 20
}
```

### Request 5: Validation Check (should fail)
- Method: `POST`
- URL: `http://localhost:3001/api/users`
- Body:

```json
{
  "name": "Bad User",
  "email": "not-an-email"
}
```

Expected status: `400`

## 6) Verify Kafka Event Flow

Check logs:

```bash
docker compose logs --since=5m email-service
docker compose logs --since=5m user-service
```

You should see:
- email-service logs for welcome email (`user-created`)
- email-service logs for order confirmation (`order-created`)
- user-service log: `User orderCount incremented from order-created event`

## 6.5) Run Simple Frontend

In a new terminal:

```bash
cd frontend
python -m http.server 5173
```

Open:

```text
http://localhost:5173
```

Use the page to:
- check both health endpoints
- create a user
- create an order (user ID auto-fills after user creation)

## 7) Run Automated API Smoke Test

```bash
python scripts/test_apis.py
```

Expected summary:
- `9 passed, 0 failed`

## 8) Stop / Reset

Stop containers:

```bash
docker compose down
```

If frontend is running in another terminal, stop it with `Ctrl + C`.

Stop + remove DB data (full reset):

```bash
docker compose down -v
```

## 9) Troubleshooting

### PowerShell `curl` errors
Use `curl.exe` instead of `curl` alias:

```bash
curl.exe http://localhost:3001/health
```

### Port already in use
- Change host port mappings in `docker-compose.yml`
- Re-run:

```bash
docker compose down
docker compose up -d --build
```

### Services not ready yet
Wait 15-30 seconds, then retry health checks.

---

## Optional: Run APIs Locally (without Docker for app services)

If you want only infra in Docker:

```bash
docker compose up -d zookeeper kafka kafka-init mongo
```

Then run services in 3 terminals:

```bash
cd user-service && npm install && npm start
cd order-service && npm install && npm start
cd email-service && npm install && npm start
```
