package com.cafepos.backend.controller;

import com.cafepos.backend.dto.order.OrderResponse;
import com.cafepos.backend.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class OrderConfirmController {

    private final OrderService orderService;

    public OrderConfirmController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PutMapping("/orders/{id}/confirm")
    public ResponseEntity<OrderResponse> confirmOrderAlias(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.confirmOrder(id));
    }
}
