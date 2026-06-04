package com.cafepos.backend.dto.order;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class OrderPaymentResponse {

    private final String method;
    private final BigDecimal amount;
    private final BigDecimal cashReceived;
    private final BigDecimal changeAmount;
    private final LocalDateTime createdAt;

    public OrderPaymentResponse(String method, BigDecimal amount, BigDecimal cashReceived,
                                BigDecimal changeAmount, LocalDateTime createdAt) {
        this.method = method;
        this.amount = amount;
        this.cashReceived = cashReceived;
        this.changeAmount = changeAmount;
        this.createdAt = createdAt;
    }

    public String getMethod() {
        return method;
    }

    public BigDecimal getAmount() {
        return amount;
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
