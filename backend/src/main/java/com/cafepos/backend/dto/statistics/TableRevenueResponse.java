package com.cafepos.backend.dto.statistics;

import java.math.BigDecimal;

public class TableRevenueResponse {
    private Long tableId;
    private String tableName;
    private Integer orderCount;
    private BigDecimal revenue;

    public TableRevenueResponse(Long tableId, String tableName, Integer orderCount, BigDecimal revenue) {
        this.tableId = tableId;
        this.tableName = tableName;
        this.orderCount = orderCount;
        this.revenue = revenue;
    }

    public Long getTableId() { return tableId; }
    public String getTableName() { return tableName; }
    public Integer getOrderCount() { return orderCount; }
    public BigDecimal getRevenue() { return revenue; }
}
