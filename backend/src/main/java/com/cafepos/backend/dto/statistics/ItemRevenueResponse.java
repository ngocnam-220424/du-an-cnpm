package com.cafepos.backend.dto.statistics;

import java.math.BigDecimal;

public class ItemRevenueResponse {
    private Long menuItemId;
    private String itemName;
    private Integer quantitySold;
    private BigDecimal revenue;

    public ItemRevenueResponse(Long menuItemId, String itemName, Integer quantitySold, BigDecimal revenue) {
        this.menuItemId = menuItemId;
        this.itemName = itemName;
        this.quantitySold = quantitySold;
        this.revenue = revenue;
    }

    public Long getMenuItemId() { return menuItemId; }
    public String getItemName() { return itemName; }
    public Integer getQuantitySold() { return quantitySold; }
    public BigDecimal getRevenue() { return revenue; }
}
