package com.cafepos.backend.dto.table;

import java.math.BigDecimal;

public class TableResponse {

    private final Long id;
    private final String name;
    private final String status;
    private final String statusLabel;
    private final Long activeOrderId;
    private final Integer itemCount;
    private final BigDecimal total;
    private final String qrUrl;

    public TableResponse(Long id, String name, String status, String statusLabel,
                         Long activeOrderId, Integer itemCount, BigDecimal total, String qrUrl) {
        this.id = id;
        this.name = name;
        this.status = status;
        this.statusLabel = statusLabel;
        this.activeOrderId = activeOrderId;
        this.itemCount = itemCount;
        this.total = total;
        this.qrUrl = qrUrl;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getStatus() {
        return status;
    }

    public String getStatusLabel() {
        return statusLabel;
    }

    public Long getActiveOrderId() {
        return activeOrderId;
    }

    public Integer getItemCount() {
        return itemCount;
    }

    public BigDecimal getTotal() {
        return total;
    }

    public String getQrUrl() {
        return qrUrl;
    }
}
