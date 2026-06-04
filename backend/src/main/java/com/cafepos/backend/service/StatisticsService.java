package com.cafepos.backend.service;

import com.cafepos.backend.dto.statistics.DailyStatisticsResponse;
import com.cafepos.backend.dto.statistics.ItemRevenueResponse;
import com.cafepos.backend.dto.statistics.TableRevenueResponse;
import com.cafepos.backend.entity.Order;
import com.cafepos.backend.entity.OrderItem;
import com.cafepos.backend.entity.Payment;
import com.cafepos.backend.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class StatisticsService {

    private final PaymentRepository paymentRepository;

    public StatisticsService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    public DailyStatisticsResponse getDailyStatistics(LocalDate date) {
        LocalDate targetDate = date != null ? date : LocalDate.now();
        LocalDateTime start = targetDate.atStartOfDay();
        LocalDateTime end = targetDate.plusDays(1).atStartOfDay();
        List<Payment> payments = paymentRepository.findByCreatedAtBetweenOrderByCreatedAtAsc(start, end);

        BigDecimal totalRevenue = payments.stream()
            .map(Payment::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        int totalItemsSold = payments.stream()
            .map(Payment::getOrder)
            .flatMap(order -> order.getItems().stream())
            .mapToInt(OrderItem::getQuantity)
            .sum();

        return new DailyStatisticsResponse(
            targetDate,
            totalRevenue,
            payments.size(),
            totalItemsSold,
            buildItemRevenue(payments),
            buildTableRevenue(payments)
        );
    }

    private List<ItemRevenueResponse> buildItemRevenue(List<Payment> payments) {
        Map<Long, ItemRevenueAccumulator> map = new LinkedHashMap<>();

        for (Payment payment : payments) {
            Order order = payment.getOrder();
            for (OrderItem orderItem : order.getItems()) {
                Long menuItemId = orderItem.getMenuItem().getId();
                ItemRevenueAccumulator accumulator = map.computeIfAbsent(menuItemId,
                    id -> new ItemRevenueAccumulator(menuItemId, orderItem.getMenuItem().getName()));
                accumulator.quantity += orderItem.getQuantity();
                accumulator.revenue = accumulator.revenue.add(orderItem.getPrice().multiply(BigDecimal.valueOf(orderItem.getQuantity())));
            }
        }

        return map.values()
            .stream()
            .map(acc -> new ItemRevenueResponse(acc.menuItemId, acc.itemName, acc.quantity, acc.revenue))
            .sorted(Comparator.comparing(ItemRevenueResponse::getRevenue).reversed())
            .toList();
    }

    private List<TableRevenueResponse> buildTableRevenue(List<Payment> payments) {
        Map<Long, TableRevenueAccumulator> map = new LinkedHashMap<>();

        for (Payment payment : payments) {
            Order order = payment.getOrder();
            Long tableId = order.getCafeTable().getId();
            TableRevenueAccumulator accumulator = map.computeIfAbsent(tableId,
                id -> new TableRevenueAccumulator(tableId, order.getCafeTable().getName()));
            accumulator.orderCount += 1;
            accumulator.revenue = accumulator.revenue.add(payment.getAmount());
        }

        return map.values()
            .stream()
            .map(acc -> new TableRevenueResponse(acc.tableId, acc.tableName, acc.orderCount, acc.revenue))
            .sorted(Comparator.comparing(TableRevenueResponse::getRevenue).reversed())
            .toList();
    }

    private static class ItemRevenueAccumulator {
        private final Long menuItemId;
        private final String itemName;
        private int quantity = 0;
        private BigDecimal revenue = BigDecimal.ZERO;

        private ItemRevenueAccumulator(Long menuItemId, String itemName) {
            this.menuItemId = menuItemId;
            this.itemName = itemName;
        }
    }

    private static class TableRevenueAccumulator {
        private final Long tableId;
        private final String tableName;
        private int orderCount = 0;
        private BigDecimal revenue = BigDecimal.ZERO;

        private TableRevenueAccumulator(Long tableId, String tableName) {
            this.tableId = tableId;
            this.tableName = tableName;
        }
    }
}
