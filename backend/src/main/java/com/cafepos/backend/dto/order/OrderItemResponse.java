package com.cafepos.backend.dto.order;

import java.math.BigDecimal;

public class OrderItemResponse {

    private final Long id;
    private final Long menuItemId;
    private final String name;
    private final String image;
    private final Integer quantity;
    private final BigDecimal price;
    private final BigDecimal lineTotal;

    public OrderItemResponse(Long id, Long menuItemId, String name, String image,
                             Integer quantity, BigDecimal price, BigDecimal lineTotal) {
        this.id = id;
        this.menuItemId = menuItemId;
        this.name = name;
        this.image = image;
        this.quantity = quantity;
        this.price = price;
        this.lineTotal = lineTotal;
    }

    public Long getId() {
        return id;
    }

    public Long getMenuItemId() {
        return menuItemId;
    }

    public String getName() {
        return name;
    }

    public String getImage() {
        return image;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public BigDecimal getLineTotal() {
        return lineTotal;
    }
}
