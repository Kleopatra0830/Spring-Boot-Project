# How to run async-order-service

## 1. Start RabbitMQ

The app needs RabbitMQ. With Docker:

```bash
docker run -d -p 5672:5672 -p 15672:15672 --name rabbitmq rabbitmq:3-management
```

- AMQP: `localhost:5672`
- Management UI: http://localhost:15672 (login `guest` / `guest`)

## 2. Run the app

From the **async-order-service** folder:

**Option A – Gradle wrapper (recommended):**

```bash
cd async-order-service
./gradlew bootRun
```

**Option B – Gradle (if installed):**

```bash
cd async-order-service
gradle bootRun
```

**Option C – IDE**

- Open `async-order-service` as a Gradle/Java project.
- Run the main class: `com.example.orders.AsyncOrderApplication`.

## 3. Check it’s running

- API: http://localhost:8081  
- Example: `curl http://localhost:8081/api/orders/customer/cust-001`  
- Place an order: see README.md for curl examples.

## 4. Run the React frontend (optional)

From the **async-order-service** folder:

```bash
cd frontend
npm install
npm run dev
```

- Frontend: http://localhost:5173  
- The dev server proxies `/api` to the backend (8081), so the backend must be running.

## Troubleshooting

- **“Connection refused” to RabbitMQ**  
  Start RabbitMQ first (step 1).

- **No Gradle**  
  Install from https://gradle.org/install or use your IDE’s built-in Gradle.

- **Port 8081 in use**  
  Change `server.port` in `src/main/resources/application.properties`.
