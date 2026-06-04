package com.cafepos.backend.controller;

import com.cafepos.backend.dto.inventory.InventoryResponse;
import com.cafepos.backend.dto.inventory.InventorySettingsRequest;
import com.cafepos.backend.dto.inventory.InventoryTransactionResponse;
import com.cafepos.backend.dto.inventory.StockUpdateRequest;
import com.cafepos.backend.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping
    public ResponseEntity<List<InventoryResponse>> getInventory() {
        return ResponseEntity.ok(inventoryService.getInventory());
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<InventoryTransactionResponse>> getRecentTransactions() {
        return ResponseEntity.ok(inventoryService.getRecentTransactions());
    }

    @PostMapping("/{id}/import")
    public ResponseEntity<InventoryResponse> importStock(@PathVariable Long id,
                                                         @Valid @RequestBody StockUpdateRequest request) {
        return ResponseEntity.ok(inventoryService.importStock(id, request));
    }

    @PostMapping("/{id}/export")
    public ResponseEntity<InventoryResponse> exportStock(@PathVariable Long id,
                                                         @Valid @RequestBody StockUpdateRequest request) {
        return ResponseEntity.ok(inventoryService.exportStock(id, request));
    }

    @PutMapping("/{id}/settings")
    public ResponseEntity<InventoryResponse> updateSettings(@PathVariable Long id,
                                                            @Valid @RequestBody InventorySettingsRequest request) {
        return ResponseEntity.ok(inventoryService.updateSettings(id, request));
    }
}
