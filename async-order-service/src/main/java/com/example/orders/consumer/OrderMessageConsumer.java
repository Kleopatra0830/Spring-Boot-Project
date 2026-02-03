package com.example.orders.consumer;

import com.example.orders.config.RabbitMQConfig;
import com.example.orders.model.Order;
import com.example.orders.model.OrderStatus;
import com.example.orders.repository.OrderRepository;
import com.example.orders.messaging.OrderMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderMessageConsumer {

    private final OrderRepository orderRepository;

    @RabbitListener(queues = RabbitMQConfig.ORDER_QUEUE)
    public void processOrder(OrderMessage message) {
        log.info("Processing order: {}", message.getOrderNumber());

        Order order = orderRepository.findById(message.getOrderId())
                .orElseThrow(() -> new IllegalStateException("Order not found: " + message.getOrderId()));

        try {
            order.setStatus(OrderStatus.PROCESSING);
            orderRepository.save(order);

            // Simulate async steps: inventory check, payment, fulfillment
            simulateInventoryCheck();
            simulatePaymentValidation();
            simulateFulfillment();

            order.setStatus(OrderStatus.CONFIRMED);
            orderRepository.save(order);
            log.info("Order {} processed successfully", message.getOrderNumber());
        } catch (Exception e) {
            log.error("Order {} processing failed: {}", message.getOrderNumber(), e.getMessage());
            order.setStatus(OrderStatus.FAILED);
            orderRepository.save(order);
        }
    }

    private void simulateInventoryCheck() throws InterruptedException {
        Thread.sleep(200);
    }

    private void simulatePaymentValidation() throws InterruptedException {
        Thread.sleep(300);
    }

    private void simulateFulfillment() throws InterruptedException {
        Thread.sleep(150);
    }
}
