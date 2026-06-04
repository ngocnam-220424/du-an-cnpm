package com.cafepos.backend.service;

import com.cafepos.backend.dto.order.OrderItemRequest;
import com.cafepos.backend.dto.order.OrderItemResponse;
import com.cafepos.backend.dto.order.OrderPaymentResponse;
import com.cafepos.backend.dto.order.OrderResponse;
import com.cafepos.backend.dto.order.OrderUpsertRequest;
import com.cafepos.backend.entity.CafeTable;
import com.cafepos.backend.entity.MenuItem;
import com.cafepos.backend.entity.MenuItemStatus;
import com.cafepos.backend.entity.Order;
import com.cafepos.backend.entity.OrderItem;
import com.cafepos.backend.entity.OrderStatus;
import com.cafepos.backend.entity.Payment;
import com.cafepos.backend.entity.TableStatus;
import com.cafepos.backend.exception.BadRequestException;
import com.cafepos.backend.exception.ResourceNotFoundException;
import com.cafepos.backend.repository.MenuItemRepository;
import com.cafepos.backend.repository.OrderRepository;
import com.cafepos.backend.repository.PaymentRepository;
import com.cafepos.backend.util.LabelUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class OrderService {

    private static final EnumSet<OrderStatus> ACTIVE_STATUSES = EnumSet.of(
        OrderStatus.SERVING,
        OrderStatus.CONFIRMED,
        OrderStatus.PAYMENT_REQUESTED
    );

    private final OrderRepository orderRepository;
    private final MenuItemRepository menuItemRepository;
    private final PaymentRepository paymentRepository;
    private final CafeTableService cafeTableService;

    public OrderService(OrderRepository orderRepository, MenuItemRepository menuItemRepository,
                        PaymentRepository paymentRepository, CafeTableService cafeTableService) {
        this.orderRepository = orderRepository;
        this.menuItemRepository = menuItemRepository;
        this.paymentRepository = paymentRepository;
        this.cafeTableService = cafeTableService;
    }

    @Transactional
    public OrderResponse upsertOrder(OrderUpsertRequest request) {
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new BadRequestException("Don hang phai co it nhat 1 mon");
        }

        CafeTable table = cafeTableService.getRequiredTable(request.getTableId());

        Order order = resolveOrder(request, table);
        if (order.getId() == null) {
            order.setCreatedAt(LocalDateTime.now());
            order.setCafeTable(table);
        }

        rebuildOrderItems(order, request.getItems());
        order.setStatus(request.getStatus() != null ? request.getStatus() : OrderStatus.SERVING);
        order.setTotal(calculateTotal(order));
        table.setStatus(CafeTableService.mapToTableStatus(order.getStatus()));

        Order savedOrder = orderRepository.save(order);
        return toResponse(savedOrder);
    }

    public List<OrderResponse> getOrders(LocalDate date, Long tableId, boolean activeOnly) {
        List<Order> orders;

        if (tableId != null) {
            orders = new ArrayList<>(orderRepository.findByCafeTableIdOrderByCreatedAtDesc(tableId));
        } else if (date != null) {
            LocalDateTime start = date.atStartOfDay();
            LocalDateTime end = date.plusDays(1).atStartOfDay();
            orders = new ArrayList<>(orderRepository.findByCreatedAtBetweenOrderByCreatedAtDesc(start, end));
        } else {
            orders = new ArrayList<>(orderRepository.findAllByOrderByCreatedAtDesc());
        }

        return orders.stream()
            .filter(order -> !activeOnly || ACTIVE_STATUSES.contains(order.getStatus()))
            .map(this::toResponse)
            .toList();
    }

    public OrderResponse getOrder(Long id) {
        return toResponse(getRequiredOrder(id));
    }

    @Transactional
    public OrderResponse confirmOrder(Long id) {
        Order order = getRequiredOrder(id);

        if (order.getStatus() == OrderStatus.PAID) {
            throw new BadRequestException("Khong the xac nhan don da hoan tat");
        }

        if (order.getStatus() == OrderStatus.PAYMENT_REQUESTED) {
            throw new BadRequestException("Don hang nay dang cho thanh toan");
        }

        order.setStatus(OrderStatus.CONFIRMED);
        order.getCafeTable().setStatus(TableStatus.CONFIRMED);
        return toResponse(orderRepository.save(order));
    }

    public OrderResponse toResponse(Order order) {
        List<OrderItemResponse> items = order.getItems()
            .stream()
            .map(item -> new OrderItemResponse(
                item.getId(),
                item.getMenuItem().getId(),
                item.getMenuItem().getName(),
                item.getMenuItem().getImage(),
                item.getQuantity(),
                item.getPrice(),
                item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()))
            ))
            .toList();

        List<Payment> payments = paymentRepository.findByOrderIdOrderByCreatedAtDesc(order.getId());
        Payment paidPayment = payments.stream()
            .filter(payment -> payment.getAmount().signum() > 0)
            .findFirst()
            .orElse(null);
        OrderPaymentResponse paymentResponse = toPaymentResponse(paidPayment);

        int itemCount = order.getItems().stream().mapToInt(OrderItem::getQuantity).sum();

        return new OrderResponse(
            order.getId(),
            order.getCafeTable().getId(),
            order.getCafeTable().getName(),
            order.getStatus().name(),
            LabelUtils.orderStatus(order.getStatus()),
            order.getTotal(),
            itemCount,
            order.getCreatedAt(),
            items,
            paymentResponse,
            paymentResponse != null ? paymentResponse.getMethod() : null,
            paymentResponse != null ? paymentResponse.getCreatedAt() : null
        );
    }

    public Order getRequiredOrder(Long id) {
        return orderRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Khong tim thay don hang"));
    }

    private Order resolveOrder(OrderUpsertRequest request, CafeTable table) {
        if (request.getOrderId() != null) {
            Order order = getRequiredOrder(request.getOrderId());
            if (!order.getCafeTable().getId().equals(table.getId())) {
                throw new BadRequestException("Don hang khong thuoc ban da chon");
            }
            if (!ACTIVE_STATUSES.contains(order.getStatus())) {
                throw new BadRequestException("Khong the cap nhat don hang da hoan tat");
            }
            return order;
        }

        return orderRepository.findFirstByCafeTableIdAndStatusInOrderByCreatedAtDesc(table.getId(), ACTIVE_STATUSES)
            .orElseGet(Order::new);
    }

    private void rebuildOrderItems(Order order, List<OrderItemRequest> requests) {
        order.clearItems();

        for (OrderItemRequest request : requests) {
            MenuItem menuItem = menuItemRepository.findById(request.getMenuItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Khong tim thay mon #" + request.getMenuItemId()));

            if (menuItem.getStatus() == MenuItemStatus.DELETED) {
                throw new BadRequestException(menuItem.getName() + " đã bị xóa khỏi menu");
            }

            if (menuItem.getStatus() == MenuItemStatus.OUT_OF_STOCK) {
                throw new BadRequestException(menuItem.getName() + " đã hết món");
            }

            OrderItem item = new OrderItem();
            item.setMenuItem(menuItem);
            item.setQuantity(request.getQuantity());
            item.setPrice(menuItem.getPrice());
            order.addItem(item);
        }
    }

    private BigDecimal calculateTotal(Order order) {
        return order.getItems()
            .stream()
            .map(item -> item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private OrderPaymentResponse toPaymentResponse(Payment payment) {
        if (payment == null) {
            return null;
        }

        BigDecimal cashReceived = payment.getCashReceived() != null
            ? payment.getCashReceived()
            : payment.getAmount();
        BigDecimal changeAmount = payment.getChangeAmount() != null
            ? payment.getChangeAmount()
            : BigDecimal.ZERO;

        return new OrderPaymentResponse(
            LabelUtils.paymentMethod(payment.getMethod()),
            payment.getAmount(),
            cashReceived,
            changeAmount,
            payment.getCreatedAt()
        );
    }
}
