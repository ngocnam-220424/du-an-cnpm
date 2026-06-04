package com.cafepos.backend.dto.payment;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PaymentResponse {

    private final Long paymentId;
    private final Long orderId;
    private final String method;
    private final BigDecimal total;
    private final BigDecimal cashReceived;
    private final BigDecimal changeAmount;
    private final LocalDateTime createdAt;

    public PaymentResponse(Long paymentId, Long orderId, String method, BigDecimal total,
                           BigDecimal cashReceived, BigDecimal changeAmount, LocalDateTime createdAt) {
        this.paymentId = paymentId;
        this.orderId = orderId;
        this.method = method;
        this.total = total;
        this.cashReceived = cashReceived;
        this.changeAmount = changeAmount;
        this.createdAt = createdAt;
    }

    public Long getPaymentId() {
        return paymentId;
    }

    public Long getOrderId() {
        return orderId;
    }

    public String getMethod() {
        return method;
    }

    public BigDecimal getTotal() {
        return total;
    }

    public BigDecimal getCashReceived() {
        return cashReceived;
    }

    public BigDecimal getChangeAmount() {
        return changeAmount;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
