package com.cafepos.backend.dto.statistics;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class DailyStatisticsResponse {
    private LocalDate date;
    private BigDecimal totalRevenue;
    private Integer totalOrders;
    private Integer totalItemsSold;
    private List<ItemRevenueResponse> revenueByItem;
    private List<TableRevenueResponse> revenueByTable;

    public DailyStatisticsResponse(LocalDate date, BigDecimal totalRevenue, Integer totalOrders,
                                   Integer totalItemsSold, List<ItemRevenueResponse> revenueByItem,
                                   List<TableRevenueResponse> revenueByTable) {
        this.date = date;
        this.totalRevenue = totalRevenue;
        this.totalOrders = totalOrders;
        this.totalItemsSold = totalItemsSold;
        this.revenueByItem = revenueByItem;
        this.revenueByTable = revenueByTable;
    }

    public LocalDate getDate() { return date; }
    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public Integer getTotalOrders() { return totalOrders; }
    public Integer getTotalItemsSold() { return totalItemsSold; }
    public List<ItemRevenueResponse> getRevenueByItem() { return revenueByItem; }
    public List<TableRevenueResponse> getRevenueByTable() { return revenueByTable; }
}
