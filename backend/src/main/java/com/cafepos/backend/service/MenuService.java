package com.cafepos.backend.service;

import com.cafepos.backend.dto.menu.MenuItemRequest;
import com.cafepos.backend.dto.menu.MenuItemResponse;
import com.cafepos.backend.dto.menu.MenuItemUpdateRequest;
import com.cafepos.backend.entity.MenuItem;
import com.cafepos.backend.entity.MenuItemStatus;
import com.cafepos.backend.exception.ResourceNotFoundException;
import com.cafepos.backend.repository.MenuItemRepository;
import com.cafepos.backend.util.LabelUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


import java.util.List;

@Service
@Transactional(readOnly = true)
public class MenuService {

    private final MenuItemRepository menuItemRepository;

    public MenuService(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    public List<MenuItemResponse> getAllMenuItems() {
        return menuItemRepository.findAllByStatusNotOrderByCategoryAscNameAsc(MenuItemStatus.DELETED)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public MenuItemResponse createMenuItem(MenuItemRequest request) {
        MenuItem item = new MenuItem();

        item.setName(request.getName().trim());
        item.setPrice(request.getPrice());
        item.setImage(request.getImage().trim());
        item.setCategory(request.getCategory());
        item.setStatus(request.getStatus() == null ? MenuItemStatus.AVAILABLE : request.getStatus());

        return toResponse(menuItemRepository.save(item));
    }

    @Transactional
    public MenuItemResponse updateMenuItem(Long id, MenuItemUpdateRequest request) {
        MenuItem item = menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy món"));

        if (request.getName() != null && !request.getName().isBlank()) {
            item.setName(request.getName().trim());
        }

        if (request.getPrice() != null) {
            item.setPrice(request.getPrice());
        }

        if (request.getImage() != null && !request.getImage().isBlank()) {
            item.setImage(request.getImage().trim());
        }

        if (request.getCategory() != null) {
            item.setCategory(request.getCategory());
        }

        if (request.getStatus() != null) {
            item.setStatus(request.getStatus());
        }

        return toResponse(menuItemRepository.save(item));
    }

    @Transactional
    public void deleteMenuItem(Long id) {
        MenuItem item = menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy món"));

        // Không xóa cứng vì order_items đang có khóa ngoại tới menu_items để giữ lịch sử đơn hàng.
        // Khi bấm Xóa, món được ẩn khỏi POS bằng trạng thái DELETED.
        item.setStatus(MenuItemStatus.DELETED);
        menuItemRepository.save(item);
    }

    public MenuItemResponse toResponse(MenuItem item) {
        return new MenuItemResponse(
                item.getId(),
                item.getName(),
                item.getPrice(),
                item.getImage(),
                item.getCategory().name(),
                LabelUtils.category(item.getCategory()),
                item.getStatus().name(),
                LabelUtils.menuStatus(item.getStatus())
        );
    }

}