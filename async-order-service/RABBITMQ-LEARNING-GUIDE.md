# RabbitMQ Learning Guide for New Developers

This guide helps you understand **RabbitMQ** and how this project uses it. No prior message-queue experience required.

---

## 1. What is RabbitMQ?

**RabbitMQ** is a **message broker**: it accepts messages from one application (the **producer**) and delivers them to another (the **consumer**). Messages are stored in **queues** until a consumer is ready to process them.

Think of it like a post office: the producer drops a letter in a mailbox (queue); the consumer later picks it up and handles it. The producer and consumer don’t need to be running at the same time, and they don’t talk to each other directly—they only talk through the queue.

---

## 2. Why use a message queue here?

In this project we use RabbitMQ to process orders **asynchronously**:

- **Without a queue:** The API would do everything in one request (save order, “check inventory,” “charge payment,” “fulfill”) and the user would wait several seconds for a response.
- **With a queue:** The API saves the order, puts a message on the queue, and returns quickly. A separate **consumer** picks up the message and does the slow work in the background. The user gets a fast response; processing happens later.

Benefits you get in this project:

| Benefit | What it means here |
|--------|---------------------|
| **Decoupling** | The REST API doesn’t need to know how “inventory” or “payment” work; it just sends a message. |
| **Async processing** | Placing an order is fast; heavy work runs in the consumer. |
| **Reliability** | If the consumer is down, messages stay in the queue until it comes back. |
| **Scalability** | You can run more consumer instances to process more orders. |

---

## 3. Core concepts (and where they appear in this repo)

| Concept | What it is | In this project |
|--------|------------|------------------|
| **Producer** | Sends messages to the broker | `OrderMessageProducer` — sends an order message when you place an order |
| **Queue** | A buffer that holds messages until they are consumed | `order.processing.queue` (defined in `RabbitMQConfig`) |
| **Consumer** | Receives messages from a queue and processes them | `OrderMessageConsumer` — listens on `order.processing.queue` and updates order status |
| **Message** | The data sent (e.g. JSON) | `OrderMessage` — order id, number, customer, total, items, etc. |

We use a **single queue** and **one consumer** in this app. RabbitMQ also supports exchanges, routing keys, and multiple queues; you can explore those after you’re comfortable with this flow.

---

## 4. Flow in this project (step by step)

```
  [User / React UI]
         │
         │  POST /api/orders
         ▼
  ┌──────────────────┐
  │  OrderController │
  │  → OrderService  │
  └────────┬─────────┘
           │ 1. Save order (PENDING → QUEUED)
           │ 2. Build OrderMessage
           │ 3. Send message to queue
           ▼
  ┌──────────────────┐         ┌─────────────────────────┐
  │ OrderMessage     │  send   │  RabbitMQ               │
  │ Producer        │ ──────► │  order.processing.queue │
  └──────────────────┘         └───────────┬─────────────┘
                                            │
                                            │  deliver
                                            ▼
                                  ┌──────────────────────┐
                                  │ OrderMessageConsumer  │
                                  │ → PROCESSING          │
                                  │ → simulate steps      │
                                  │ → CONFIRMED or FAILED │
                                  └──────────────────────┘
```

1. User places an order (REST or UI).
2. `OrderService` saves the order, sets status to `QUEUED`, and calls `OrderMessageProducer.sendOrderForProcessing(message)`.
3. The producer sends the message to the queue `order.processing.queue`.
4. `OrderMessageConsumer` is listening on that queue; when a message arrives, it loads the order, sets status to `PROCESSING`, runs the simulated steps, then sets `CONFIRMED` or `FAILED`.

---

## 5. Where to look in the code

Walk through in this order:

### 5.1 Configuration — queue and JSON

**File:** `src/main/java/com/example/orders/config/RabbitMQConfig.java`

- Declares the queue **`order.processing.queue`** (durable so it survives broker restarts).
- Registers a **JSON message converter** so we send/receive Java objects as JSON instead of raw bytes.

### 5.2 The message payload

**File:** `src/main/java/com/example/orders/messaging/OrderMessage.java`

- This is what we put on the queue: `orderId`, `orderNumber`, `customerId`, `totalAmount`, `items`, etc.
- The consumer receives this same structure.

### 5.3 Producer — sending to the queue

**File:** `src/main/java/com/example/orders/producer/OrderMessageProducer.java`

- Injects `RabbitTemplate` (Spring AMQP).
- `sendOrderForProcessing(OrderMessage message)` calls `rabbitTemplate.convertAndSend(ORDER_QUEUE, message)`.
- The template uses the JSON converter to serialize the message and send it to `order.processing.queue`.

### 5.4 Where the producer is called

**File:** `src/main/java/com/example/orders/service/OrderService.java`

- In `placeOrder()`, after saving the order and setting status to `QUEUED`, it builds an `OrderMessage` and calls `orderMessageProducer.sendOrderForProcessing(message)`.

### 5.5 Consumer — receiving and processing

**File:** `src/main/java/com/example/orders/consumer/OrderMessageConsumer.java`

- `@RabbitListener(queues = RabbitMQConfig.ORDER_QUEUE)` makes this method run whenever a message arrives on `order.processing.queue`.
- It loads the order from the DB, sets status to `PROCESSING`, runs the simulated steps, then sets `CONFIRMED` or `FAILED` and saves.

---

## 6. How to run and observe

1. **Start RabbitMQ** (e.g. with Docker):
   ```bash
   docker run -d -p 5672:5672 -p 15672:15672 --name rabbitmq rabbitmq:3-management
   ```

2. **Open the Management UI:** http://localhost:15672  
   Log in with `guest` / `guest`.

3. **Start the app:** `./gradlew bootRun` (see [RUN.md](RUN.md) if needed).

4. In the Management UI:
   - Go to **Queues**. You should see **`order.processing.queue`** (created when the app starts).
   - Place an order (React UI or `curl` from README). Watch the queue: you may see messages appear and then disappear as the consumer processes them.
   - Use **Connections** and **Channels** to see your app connected to RabbitMQ.

5. In the app logs you should see lines like:
   - `Order ORD-xxxxxxxx sent to queue for processing`
   - `Processing order: ORD-xxxxxxxx`
   - `Order ORD-xxxxxxxx processed successfully`

---

## 7. Configuration (application.properties)

Relevant settings (see `src/main/resources/application.properties`):

- `spring.rabbitmq.host` — default `localhost`
- `spring.rabbitmq.port` — default `5672` (AMQP)
- `spring.rabbitmq.username` / `password` — default `guest` / `guest`

For Docker, these defaults are enough. For a remote broker, set these (or use env vars).

---

## 8. Summary

- **RabbitMQ** = message broker; producers send to queues, consumers read from queues.
- This project uses **one queue** (`order.processing.queue`), one **producer** (after place order), and one **consumer** (async order processing).
- **Config:** `RabbitMQConfig.java`  
  **Message:** `OrderMessage.java`  
  **Send:** `OrderMessageProducer` ← called from `OrderService.placeOrder()`  
  **Receive:** `OrderMessageConsumer` with `@RabbitListener`

---

## 9. Next steps and further reading

- Change the consumer (e.g. add logging, or a different status) and watch the queue and logs again.
- Read about [RabbitMQ queues](https://www.rabbitmq.com/queues.html) and [Spring AMQP](https://spring.io/projects/spring-amqp).
- Explore **exchanges and routing keys** when you want multiple queues or routing rules (e.g. separate queues for “high priority” vs “normal” orders).

Happy learning.
