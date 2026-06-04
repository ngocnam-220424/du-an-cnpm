package com.cafepos.backend.dto.inventory;

import jakarta.validation.constraints.Min;

public class InventorySettingsRequest {

    private String unit;

    @Min(value = 0, message = "Ton toi thieu khong hop le")
    private Integer minQuantity;

    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
    public Integer getMinQuantity() { return minQuantity; }
    public void setMinQuantity(Integer minQuantity) { this.minQuantity = minQuantity; }
}
