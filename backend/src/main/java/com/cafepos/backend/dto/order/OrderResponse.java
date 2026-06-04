package com.cafepos.backend.dto.order;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class OrderResponse {

    private final Long id;
    private final Long tableId;
    private final String tableName;
    private final String status;
    private final String statusLabel;
    private final BigDecimal total;
    private final Integer itemCount;
    private final LocalDateTime createdAt;
    private final List<OrderItemResponse> items;
    private final OrderPaymentResponse payment;
    private final String paymentMethod;
    private final LocalDateTime paymentCreatedAt;

    public OrderResponse(Long id, Long tableId, String tableName, String status, String statusLabel,
                         BigDecimal total, Integer itemCount, LocalDateTime createdAt,
                         List<OrderItemResponse> items, OrderPaymentResponse payment, String paymentMethod,
                         LocalDateTime paymentCreatedAt) {
        this.id = id;
        this.tableId = tableId;
        this.tableName = tableName;
        this.status = status;
        this.statusLabel = statusLabel;
        this.total = total;
        this.itemCount = itemCount;
        this.createdAt = createdAt;
        this.items = items;
        this.payment = payment;
        this.paymentMethod = paymentMethod;
        this.paymentCreatedAt = paymentCreatedAt;
    }

    public Long getId() {
        return id;
    }

    public Long getTableId() {
        return tableId;
    }

    public String getTableName() {
        return tableName;
    }

    public String getStatus() {
        return status;
    }

    public String getStatusLabel() {
        return statusLabel;
    }

    public BigDecimal getTotal() {
        return total;
    }

    public Integer getItemCount() {
        return itemCount;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public List<OrderItemResponse> getItems() {
        return items;
    }

    public OrderPaymentResponse getPayment() {
        return payment;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public LocalDateTime getPaymentCreatedAt() {
        return paymentCreatedAt;
    }
}
