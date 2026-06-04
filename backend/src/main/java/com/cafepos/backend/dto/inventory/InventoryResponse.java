package com.cafepos.backend.dto.inventory;

import java.math.BigDecimal;

public class InventoryResponse {

    private Long id;
    private Long menuItemId;
    private String name;
    private BigDecimal price;
    private String category;
    private Integer quantity;
    private String unit;
    private Integer minQuantity;
    private String stockStatus;

    public InventoryResponse(Long id, Long menuItemId, String name, BigDecimal price, String category,
                             Integer quantity, String unit, Integer minQuantity, String stockStatus) {
        this.id = id;
        this.menuItemId = menuItemId;
        this.name = name;
        this.price = price;
        this.category = category;
        this.quantity = quantity;
        this.unit = unit;
        this.minQuantity = minQuantity;
        this.stockStatus = stockStatus;
    }

    public Long getId() { return id; }
    public Long getMenuItemId() { return menuItemId; }
    public String getName() { return name; }
    public BigDecimal getPrice() { return price; }
    public String getCategory() { return category; }
    public Integer getQuantity() { return quantity; }
    public String getUnit() { return unit; }
    public Integer getMinQuantity() { return minQuantity; }
    public String getStockStatus() { return stockStatus; }
}
