package com.example.orders.producer;

import com.example.orders.config.RabbitMQConfig;
import com.example.orders.messaging.OrderMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderMessageProducer {

    private final RabbitTemplate rabbitTemplate;

    public void sendOrderForProcessing(OrderMessage message) {
        rabbitTemplate.convertAndSend(RabbitMQConfig.ORDER_QUEUE, message);
        log.info("Order {} sent to queue for processing", message.getOrderNumber());
    }
}
