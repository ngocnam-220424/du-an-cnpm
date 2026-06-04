package com.cafepos.backend.controller;

import com.cafepos.backend.dto.table.TableResponse;
import com.cafepos.backend.dto.table.TableStatusUpdateRequest;
import com.cafepos.backend.entity.TableStatus;
import com.cafepos.backend.service.CafeTableService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/tables")
public class TableController {

    private final CafeTableService cafeTableService;

    public TableController(CafeTableService cafeTableService) {
        this.cafeTableService = cafeTableService;
    }

    @GetMapping
    public ResponseEntity<List<TableResponse>> getTables() {
        return ResponseEntity.ok(cafeTableService.getAllTables());
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<TableResponse> updateStatus(@PathVariable Long id,
                                                      @Valid @RequestBody TableStatusUpdateRequest request,
                                                      Authentication authentication) {
        if (!isAuthenticated(authentication) && request.getStatus() != TableStatus.PAYMENT_REQUESTED) {
            throw new AccessDeniedException("Khach chi duoc gui yeu cau thanh toan");
        }
        return ResponseEntity.ok(cafeTableService.updateStatus(id, request.getStatus()));
    }

    private boolean isAuthenticated(Authentication authentication) {
        return authentication != null
            && authentication.isAuthenticated()
            && !"anonymousUser".equals(authentication.getPrincipal());
    }
}
