package com.cafepos.backend.controller;

import com.cafepos.backend.dto.menu.MenuItemRequest;
import com.cafepos.backend.dto.menu.MenuItemResponse;
import com.cafepos.backend.dto.menu.MenuItemUpdateRequest;
import com.cafepos.backend.entity.MenuCategory;
import com.cafepos.backend.entity.MenuItemStatus;
import com.cafepos.backend.exception.BadRequestException;
import com.cafepos.backend.service.MenuService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/menu")
public class MenuController {

    private final MenuService menuService;

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping
    public ResponseEntity<List<MenuItemResponse>> getMenu() {
        return ResponseEntity.ok(menuService.getAllMenuItems());
    }

    // Trường hợp không upload ảnh mới: frontend gửi JSON bình thường.
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<MenuItemResponse> createMenuItem(@Valid @RequestBody MenuItemRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(menuService.createMenuItem(request));
    }

    // Trường hợp có chọn file ảnh: frontend gửi multipart/form-data.
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<MenuItemResponse> createMenuItemMultipart(
            @RequestParam("name") String name,
            @RequestParam("price") BigDecimal price,
            @RequestParam("category") MenuCategory category,
            @RequestParam(value = "status", required = false) MenuItemStatus status,
            @RequestParam(value = "image", required = false) String image,
            @RequestParam(value = "file", required = false) MultipartFile file
    ) throws Exception {
        MenuItemRequest request = new MenuItemRequest();
        request.setName(name);
        request.setPrice(price);
        request.setCategory(category);
        request.setStatus(status == null ? MenuItemStatus.AVAILABLE : status);
        request.setImage(resolveImageUrl(image, file, true));

        return ResponseEntity.status(HttpStatus.CREATED).body(menuService.createMenuItem(request));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<MenuItemResponse> updateMenuItem(
            @PathVariable Long id,
            @RequestBody MenuItemUpdateRequest request
    ) {
        return ResponseEntity.ok(menuService.updateMenuItem(id, request));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<MenuItemResponse> updateMenuItemMultipart(
            @PathVariable Long id,
            @RequestParam(value = "name", required = false) String name,
            @RequestParam(value = "price", required = false) BigDecimal price,
            @RequestParam(value = "category", required = false) MenuCategory category,
            @RequestParam(value = "status", required = false) MenuItemStatus status,
            @RequestParam(value = "image", required = false) String image,
            @RequestParam(value = "file", required = false) MultipartFile file
    ) throws Exception {
        MenuItemUpdateRequest request = new MenuItemUpdateRequest();
        request.setName(name);
        request.setPrice(price);
        request.setCategory(category);
        request.setStatus(status);
        request.setImage(resolveImageUrl(image, file, false));

        return ResponseEntity.ok(menuService.updateMenuItem(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMenuItem(@PathVariable Long id) {
        menuService.deleteMenuItem(id);
        return ResponseEntity.noContent().build();
    }

    private String resolveImageUrl(String image, MultipartFile file, boolean required) throws Exception {
        if (file != null && !file.isEmpty()) {
            return saveImage(file);
        }

        if (image != null && !image.isBlank()) {
            return image.trim();
        }

        if (required) {
            throw new BadRequestException("Vui lòng chọn ảnh món");
        }

        return null;
    }

    private String saveImage(MultipartFile file) throws Exception {
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new BadRequestException("Chỉ được upload file ảnh");
        }

        Path uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(uploadPath);

        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename() == null ? "image" : file.getOriginalFilename());
        String extension = "";
        int dotIndex = originalFilename.lastIndexOf(".");
        if (dotIndex >= 0) {
            extension = originalFilename.substring(dotIndex);
        }

        String filename = UUID.randomUUID() + extension;
        Path targetPath = uploadPath.resolve(filename);
        Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

        return "/api/uploads/" + filename;
    }
}
