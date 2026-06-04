package com.cafepos.backend.dto.menu;

import com.cafepos.backend.entity.MenuCategory;
import com.cafepos.backend.entity.MenuItemStatus;

import java.math.BigDecimal;

public class MenuItemUpdateRequest {

    private String name;
    private BigDecimal price;
    private String image;
    private MenuCategory category;
    private MenuItemStatus status;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public MenuCategory getCategory() {
        return category;
    }

    public void setCategory(MenuCategory category) {
        this.category = category;
    }

    public MenuItemStatus getStatus() {
        return status;
    }

    public void setStatus(MenuItemStatus status) {
        this.status = status;
    }
}
