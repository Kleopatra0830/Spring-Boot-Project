package com.example.orders.model;

public enum OrderStatus {
    PENDING,      // Created, waiting to be queued
    QUEUED,       // Sent to RabbitMQ
    PROCESSING,   // Consumer is processing (inventory, payment, etc.)
    CONFIRMED,    // Validated and confirmed
    SHIPPED,      // Fulfillment done
    DELIVERED,    // Completed
    CANCELLED,    // Failed or cancelled
    FAILED        // Processing failed
}
