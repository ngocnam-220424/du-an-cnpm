package com.cafepos.backend.dto.menu;

import com.cafepos.backend.entity.MenuCategory;
import com.cafepos.backend.entity.MenuItemStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class MenuItemRequest {

    @NotBlank(message = "Tên món không được để trống")
    private String name;

    @NotNull(message = "Giá món không được để trống")
    @DecimalMin(value = "0.0", inclusive = false, message = "Giá món phải lớn hơn 0")
    private BigDecimal price;

    @NotBlank(message = "Ảnh món không được để trống")
    private String image;

    @NotNull(message = "Danh mục không được để trống")
    private MenuCategory category;

    private MenuItemStatus status = MenuItemStatus.AVAILABLE;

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