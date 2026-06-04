package com.cafepos.backend.service;

import com.cafepos.backend.dto.table.TableResponse;
import com.cafepos.backend.entity.CafeTable;
import com.cafepos.backend.entity.Order;
import com.cafepos.backend.entity.OrderStatus;
import com.cafepos.backend.entity.TableStatus;
import com.cafepos.backend.exception.BadRequestException;
import com.cafepos.backend.exception.ResourceNotFoundException;
import com.cafepos.backend.repository.CafeTableRepository;
import com.cafepos.backend.repository.OrderRepository;
import com.cafepos.backend.util.LabelUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.util.UriUtils;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.EnumSet;
import java.util.List;
import java.util.Optional;

@Service
@Transactional(readOnly = true)
public class CafeTableService {

    private static final EnumSet<OrderStatus> ACTIVE_STATUSES = EnumSet.of(
        OrderStatus.SERVING,
        OrderStatus.CONFIRMED,
        OrderStatus.PAYMENT_REQUESTED
    );

    private final CafeTableRepository cafeTableRepository;
    private final OrderRepository orderRepository;
    private final String frontendBaseUrl;

    public CafeTableService(CafeTableRepository cafeTableRepository, OrderRepository orderRepository,
                            @Value("${app.frontend-base-url:http://localhost:5173}") String frontendBaseUrl) {
        this.cafeTableRepository = cafeTableRepository;
        this.orderRepository = orderRepository;
        this.frontendBaseUrl = frontendBaseUrl;
    }

    public List<TableResponse> getAllTables() {
        return cafeTableRepository.findAll()
            .stream()
            .sorted((first, second) -> first.getName().compareToIgnoreCase(second.getName()))
            .map(this::toResponse)
            .toList();
    }

    @Transactional
    public TableResponse updateStatus(Long id, TableStatus status) {
        CafeTable table = getRequiredTable(id);
        Optional<Order> activeOrder = orderRepository.findFirstByCafeTableIdAndStatusInOrderByCreatedAtDesc(
            table.getId(),
            ACTIVE_STATUSES
        );

        if (status == TableStatus.EMPTY && activeOrder.isPresent()) {
            throw new BadRequestException("Khong the chuyen ban ve trong khi van con don mo");
        }
        if (status != TableStatus.EMPTY && activeOrder.isEmpty()) {
            throw new BadRequestException("Ban nay chua co don mo de cap nhat trang thai");
        }

        table.setStatus(status);
        activeOrder.ifPresent(order -> order.setStatus(mapToOrderStatus(status)));
        cafeTableRepository.save(table);
        activeOrder.ifPresent(orderRepository::save);
        return toResponse(table);
    }

    public CafeTable getRequiredTable(Long id) {
        return cafeTableRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Khong tim thay ban"));
    }

    public TableResponse toResponse(CafeTable table) {
        Optional<Order> activeOrder = orderRepository.findFirstByCafeTableIdAndStatusInOrderByCreatedAtDesc(
            table.getId(),
            ACTIVE_STATUSES
        );

        int itemCount = activeOrder.map(order -> order.getItems().stream().mapToInt(item -> item.getQuantity()).sum()).orElse(0);
        BigDecimal total = activeOrder.map(Order::getTotal).orElse(BigDecimal.ZERO);

        return new TableResponse(
            table.getId(),
            table.getName(),
            table.getStatus().name(),
            LabelUtils.tableStatus(table.getStatus()),
            activeOrder.map(Order::getId).orElse(null),
            itemCount,
            total,
            buildQrUrl(table)
        );
    }

    public static TableStatus mapToTableStatus(OrderStatus orderStatus) {
        return switch (orderStatus) {
            case SERVING -> TableStatus.SERVING;
            case CONFIRMED -> TableStatus.CONFIRMED;
            case PAYMENT_REQUESTED -> TableStatus.PAYMENT_REQUESTED;
            case PAID -> TableStatus.EMPTY;
        };
    }

    public static OrderStatus mapToOrderStatus(TableStatus tableStatus) {
        return switch (tableStatus) {
            case EMPTY -> throw new IllegalArgumentException("Trang thai trong khong anh xa sang don mo");
            case SERVING -> OrderStatus.SERVING;
            case CONFIRMED -> OrderStatus.CONFIRMED;
            case PAYMENT_REQUESTED -> OrderStatus.PAYMENT_REQUESTED;
        };
    }

    private String buildQrUrl(CafeTable table) {
        return frontendBaseUrl + "/khach/" + UriUtils.encodePathSegment(table.getName(), StandardCharsets.UTF_8);
    }
}
