package com.cafepos.backend.dto.menu;

import java.math.BigDecimal;

public class MenuItemResponse {

    private final Long id;
    private final String name;
    private final BigDecimal price;
    private final String image;
    private final String category;
    private final String categoryLabel;
    private final String status;
    private final String statusLabel;

    public MenuItemResponse(Long id, String name, BigDecimal price, String image, String category,
                            String categoryLabel, String status, String statusLabel) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.image = image;
        this.category = category;
        this.categoryLabel = categoryLabel;
        this.status = status;
        this.statusLabel = statusLabel;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public String getImage() {
        return image;
    }

    public String getCategory() {
        return category;
    }

    public String getCategoryLabel() {
        return categoryLabel;
    }

    public String getStatus() {
        return status;
    }

    public String getStatusLabel() {
        return statusLabel;
    }
}
