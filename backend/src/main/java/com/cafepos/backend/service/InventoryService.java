package com.cafepos.backend.service;

import com.cafepos.backend.dto.inventory.InventoryResponse;
import com.cafepos.backend.dto.inventory.InventorySettingsRequest;
import com.cafepos.backend.dto.inventory.InventoryTransactionResponse;
import com.cafepos.backend.dto.inventory.StockUpdateRequest;
import com.cafepos.backend.entity.InventoryItem;
import com.cafepos.backend.entity.InventoryTransaction;
import com.cafepos.backend.entity.InventoryTransactionType;
import com.cafepos.backend.entity.MenuItem;
import com.cafepos.backend.entity.MenuItemStatus;
import com.cafepos.backend.entity.Order;
import com.cafepos.backend.entity.OrderItem;
import com.cafepos.backend.exception.BadRequestException;
import com.cafepos.backend.exception.ResourceNotFoundException;
import com.cafepos.backend.repository.InventoryItemRepository;
import com.cafepos.backend.repository.InventoryTransactionRepository;
import com.cafepos.backend.repository.MenuItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class InventoryService {

    private final InventoryItemRepository inventoryItemRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final MenuItemRepository menuItemRepository;

    public InventoryService(InventoryItemRepository inventoryItemRepository,
                            InventoryTransactionRepository transactionRepository,
                            MenuItemRepository menuItemRepository) {
        this.inventoryItemRepository = inventoryItemRepository;
        this.transactionRepository = transactionRepository;
        this.menuItemRepository = menuItemRepository;
    }

    @Transactional
    public List<InventoryResponse> getInventory() {
        syncMissingInventoryItems();
        return inventoryItemRepository.findAll()
            .stream()
            .filter(item -> item.getMenuItem().getStatus() != MenuItemStatus.DELETED)
            .map(this::toResponse)
            .toList();
    }

    public List<InventoryTransactionResponse> getRecentTransactions() {
        return transactionRepository.findTop100ByOrderByCreatedAtDesc()
            .stream()
            .map(this::toTransactionResponse)
            .toList();
    }

    @Transactional
    public InventoryResponse importStock(Long inventoryItemId, StockUpdateRequest request) {
        InventoryItem item = getRequiredInventoryItem(inventoryItemId);
        validateQuantity(request.getQuantity());
        int beforeQuantity = safeQuantity(item.getQuantity());
        int afterQuantity = beforeQuantity + request.getQuantity();
        item.setQuantity(afterQuantity);
        InventoryItem savedItem = inventoryItemRepository.save(item);
        saveTransaction(savedItem, InventoryTransactionType.IMPORT, request.getQuantity(), beforeQuantity, afterQuantity, request.getNote());
        return toResponse(savedItem);
    }

    @Transactional
    public InventoryResponse exportStock(Long inventoryItemId, StockUpdateRequest request) {
        InventoryItem item = getRequiredInventoryItem(inventoryItemId);
        validateQuantity(request.getQuantity());
        deductStock(item, request.getQuantity(), InventoryTransactionType.EXPORT, request.getNote());
        return toResponse(item);
    }

    @Transactional
    public InventoryResponse updateSettings(Long inventoryItemId, InventorySettingsRequest request) {
        InventoryItem item = getRequiredInventoryItem(inventoryItemId);
        if (request.getUnit() != null && !request.getUnit().isBlank()) {
            item.setUnit(request.getUnit().trim());
        }
        if (request.getMinQuantity() != null) {
            item.setMinQuantity(request.getMinQuantity());
        }
        return toResponse(inventoryItemRepository.save(item));
    }

    @Transactional
    public void deductForSale(Order order) {
        for (OrderItem orderItem : order.getItems()) {
            InventoryItem inventoryItem = inventoryItemRepository.findByMenuItemId(orderItem.getMenuItem().getId())
                .orElseGet(() -> createInventoryItem(orderItem.getMenuItem()));
            String note = "Tự động trừ kho khi thanh toán đơn #" + order.getId();
            deductStock(inventoryItem, orderItem.getQuantity(), InventoryTransactionType.SALE, note);
        }
    }

    private void deductStock(InventoryItem item, Integer quantity, InventoryTransactionType type, String note) {
        int beforeQuantity = safeQuantity(item.getQuantity());
        if (beforeQuantity < quantity) {
            throw new BadRequestException(item.getMenuItem().getName() + " không đủ số lượng trong kho. Còn: " + beforeQuantity);
        }
        int afterQuantity = beforeQuantity - quantity;
        item.setQuantity(afterQuantity);
        inventoryItemRepository.save(item);
        saveTransaction(item, type, quantity, beforeQuantity, afterQuantity, note);
    }

    private void saveTransaction(InventoryItem item, InventoryTransactionType type, Integer quantity,
                                 Integer beforeQuantity, Integer afterQuantity, String note) {
        InventoryTransaction transaction = new InventoryTransaction();
        transaction.setInventoryItem(item);
        transaction.setType(type);
        transaction.setQuantity(quantity);
        transaction.setBeforeQuantity(beforeQuantity);
        transaction.setAfterQuantity(afterQuantity);
        transaction.setNote(note);
        transaction.setCreatedAt(LocalDateTime.now());
        transactionRepository.save(transaction);
    }

    private int safeQuantity(Integer quantity) {
        return quantity == null ? 0 : quantity;
    }

    private InventoryItem getRequiredInventoryItem(Long id) {
        return inventoryItemRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hàng hóa trong kho"));
    }

    private void validateQuantity(Integer quantity) {
        if (quantity == null || quantity <= 0) {
            throw new BadRequestException("Số lượng phải lớn hơn 0");
        }
    }

    private void syncMissingInventoryItems() {
        List<MenuItem> menuItems = menuItemRepository.findAllByStatusNotOrderByCategoryAscNameAsc(MenuItemStatus.DELETED);
        for (MenuItem menuItem : menuItems) {
            if (!inventoryItemRepository.existsByMenuItemId(menuItem.getId())) {
                inventoryItemRepository.save(createInventoryItem(menuItem));
            }
        }
    }

    private InventoryItem createInventoryItem(MenuItem menuItem) {
        InventoryItem item = new InventoryItem();
        item.setMenuItem(menuItem);
        item.setQuantity(0);
        item.setUnit("món");
        item.setMinQuantity(10);
        return item;
    }

    private InventoryResponse toResponse(InventoryItem item) {
        return new InventoryResponse(
            item.getId(),
            item.getMenuItem().getId(),
            item.getMenuItem().getName(),
            item.getMenuItem().getPrice(),
            item.getMenuItem().getCategory().name(),
            item.getQuantity(),
            item.getUnit(),
            item.getMinQuantity(),
            resolveStockStatus(item)
        );
    }

    private String resolveStockStatus(InventoryItem item) {
        if (item.getQuantity() <= 0) {
            return "OUT_OF_STOCK";
        }
        if (item.getQuantity() <= item.getMinQuantity()) {
            return "LOW_STOCK";
        }
        return "AVAILABLE";
    }

    private InventoryTransactionResponse toTransactionResponse(InventoryTransaction transaction) {
        return new InventoryTransactionResponse(
            transaction.getId(),
            transaction.getInventoryItem().getId(),
            transaction.getInventoryItem().getMenuItem().getName(),
            transaction.getType().name(),
            transaction.getQuantity(),
            transaction.getNote(),
            transaction.getCreatedAt()
        );
    }
}
