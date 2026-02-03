package com.example.orders.messaging;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;

/**
 * Message payload sent to RabbitMQ for async order processing.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderMessage implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long orderId;
    private String orderNumber;
    private String customerId;
    private BigDecimal totalAmount;
    private String shippingAddress;
    private List<OrderItemMessage> items;
    private long createdAtEpochMillis;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItemMessage implements Serializable {
        private static final long serialVersionUID = 1L;
        private String productId;
        private String productName;
        private int quantity;
        private BigDecimal unitPrice;
    }
}
