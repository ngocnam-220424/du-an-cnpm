package com.cafepos.backend.service;

import com.cafepos.backend.dto.payment.PaymentRequest;
import com.cafepos.backend.dto.payment.PaymentResponse;
import com.cafepos.backend.entity.Order;
import com.cafepos.backend.entity.OrderStatus;
import com.cafepos.backend.entity.Payment;
import com.cafepos.backend.entity.PaymentMethod;
import com.cafepos.backend.entity.TableStatus;
import com.cafepos.backend.exception.BadRequestException;
import com.cafepos.backend.repository.OrderRepository;
import com.cafepos.backend.repository.PaymentRepository;
import com.cafepos.backend.util.LabelUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
@Transactional(readOnly = true)
public class PaymentService {

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final InventoryService inventoryService;

    public PaymentService(OrderRepository orderRepository, PaymentRepository paymentRepository, InventoryService inventoryService) {
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
        this.inventoryService = inventoryService;
    }

    @Transactional
    public PaymentResponse createPayment(PaymentRequest request) {
        Order order = orderRepository.findById(request.getOrderId())
            .orElseThrow(() -> new BadRequestException("Khong tim thay don hang"));

        if (order.getStatus() == OrderStatus.PAID) {
            throw new BadRequestException("Don hang nay da duoc xu ly thanh toan");
        }

        BigDecimal total = order.getTotal();
        BigDecimal receivedAmount = resolveReceivedAmount(request.getMethod(), request.getReceivedAmount(), total);
        BigDecimal changeAmount = receivedAmount.subtract(total).max(BigDecimal.ZERO);

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setMethod(request.getMethod());
        payment.setAmount(total);
        payment.setCashReceived(receivedAmount);
        payment.setChangeAmount(changeAmount);
        payment.setCreatedAt(LocalDateTime.now());

        inventoryService.deductForSale(order);

        Payment savedPayment = paymentRepository.save(payment);
        order.setStatus(OrderStatus.PAID);
        order.getCafeTable().setStatus(TableStatus.EMPTY);
        orderRepository.save(order);

        return new PaymentResponse(
            savedPayment.getId(),
            order.getId(),
            LabelUtils.paymentMethod(savedPayment.getMethod()),
            total,
            savedPayment.getCashReceived(),
            savedPayment.getChangeAmount(),
            savedPayment.getCreatedAt()
        );
    }

    private BigDecimal resolveReceivedAmount(PaymentMethod method, BigDecimal receivedAmount, BigDecimal total) {
        if (method == PaymentMethod.CASH) {
            if (receivedAmount == null) {
                throw new BadRequestException("Can nhap so tien khach dua");
            }
            if (receivedAmount.compareTo(total) < 0) {
                throw new BadRequestException("So tien khach dua chua du");
            }
            return receivedAmount;
        }

        return total;
    }
}
