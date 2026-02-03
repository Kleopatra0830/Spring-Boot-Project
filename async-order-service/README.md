# Async Order Processing Service

A Spring Boot service that processes orders **asynchronously** using **RabbitMQ**. Place orders via REST or the React UI; orders are enqueued and processed by a background consumer (inventory, payment, fulfillment simulation).

## What's in this repo

| Part | Tech | Description |
|------|------|--------------|
| **Backend** | Spring Boot 3, Java 17 | REST API, JPA/H2, RabbitMQ producer & consumer |
| **Frontend** | React (Vite) | Place order, view orders by customer, order detail |
| **Message broker** | RabbitMQ | Queue `order.processing.queue` for async processing |

## Design

1. **REST API** → place order → save as `PENDING` → publish to **order.processing.queue** → update to `QUEUED`
2. **Consumer** listens on the queue → sets `PROCESSING` → runs validation steps → sets `CONFIRMED` or `FAILED`
3. **H2** in-memory DB for demo; **RabbitMQ** must be running (Docker or local).

**Order status flow:** `PENDING` → `QUEUED` → `PROCESSING` → `CONFIRMED` (or `FAILED`)

## Prerequisites

- **Java 17+**
- **Node.js** (for the React frontend)
- **RabbitMQ** (e.g. via Docker; see below)
- **Docker** (optional, for RabbitMQ)

## Quick start

1. **Start RabbitMQ** (required for the backend):
   ```bash
   docker run -d -p 5672:5672 -p 15672:15672 --name rabbitmq rabbitmq:3-management
   ```
   Management UI: http://localhost:15672 (login `guest` / `guest`)

2. **Run the backend** (from this folder):
   ```bash
   ./gradlew bootRun
   ```
   API: http://localhost:8081

3. **Run the frontend** (optional):
   ```bash
   cd frontend && npm install && npm run dev
   ```
   UI: http://localhost:5173 (proxies `/api` to 8081)

**Detailed run options** (IDE, Gradle vs wrapper, troubleshooting): see **[RUN.md](RUN.md)**.

## API

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/orders` | Place a new order (body: customerId, shippingAddress?, notes?, items[]) |
| `GET` | `/api/orders/{id}` | Get order by ID |
| `GET` | `/api/orders/number/{orderNumber}` | Get order by order number |
| `GET` | `/api/orders/customer/{customerId}` | List orders for a customer |
| `GET` | `/` | Service info (name, status, API path) |

### Example: place order

```bash
curl -X POST http://localhost:8081/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "cust-001",
    "shippingAddress": "123 Main St",
    "items": [
      { "productId": "P1", "productName": "Widget", "quantity": 2, "unitPrice": 19.99 },
      { "productId": "P2", "productName": "Gadget", "quantity": 1, "unitPrice": 49.99 }
    ]
  }'
```

### Example: get orders by customer

```bash
curl http://localhost:8081/api/orders/customer/cust-001
```

## Other endpoints

- **Root:** http://localhost:8081 → JSON with service name and API path
- **H2 console:** http://localhost:8081/h2-console (JDBC URL: `jdbc:h2:mem:orderdb`, user `sa`, password blank)

## Learning RabbitMQ with this project

New to RabbitMQ or message queues? This repo is set up as a small, self-contained example. See **[RABBITMQ-LEARNING-GUIDE.md](RABBITMQ-LEARNING-GUIDE.md)** for:

- What RabbitMQ is and why we use it here
- Producer, consumer, and queue in this codebase
- Where to look in the code and how to observe messages in the Management UI
- Next steps and further reading

## Project structure (high level)

```
async-order-service/
├── src/main/java/.../orders/
│   ├── config/RabbitMQConfig.java    # Queue + JSON converter
│   ├── producer/OrderMessageProducer.java
│   ├── consumer/OrderMessageConsumer.java
│   ├── messaging/OrderMessage.java   # Payload sent to queue
│   ├── controller/, service/, repository/, dto/, model/
│   └── AsyncOrderApplication.java
├── frontend/                         # React (Vite) UI
├── RUN.md                            # How to run (detailed)
└── RABBITMQ-LEARNING-GUIDE.md        # RabbitMQ intro for new devs
```

## License

Use as you like for learning or as a template.
