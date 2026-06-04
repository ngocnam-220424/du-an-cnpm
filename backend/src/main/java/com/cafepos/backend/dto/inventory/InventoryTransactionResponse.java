package com.cafepos.backend.dto.inventory;

import java.time.LocalDateTime;

public class InventoryTransactionResponse {

    private Long id;
    private Long inventoryItemId;
    private String itemName;
    private String type;
    private Integer quantity;
    private String note;
    private LocalDateTime createdAt;

    public InventoryTransactionResponse(Long id, Long inventoryItemId, String itemName, String type,
                                        Integer quantity, String note, LocalDateTime createdAt) {
        this.id = id;
        this.inventoryItemId = inventoryItemId;
        this.itemName = itemName;
        this.type = type;
        this.quantity = quantity;
        this.note = note;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public Long getInventoryItemId() { return inventoryItemId; }
    public String getItemName() { return itemName; }
    public String getType() { return type; }
    public Integer getQuantity() { return quantity; }
    public String getNote() { return note; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
