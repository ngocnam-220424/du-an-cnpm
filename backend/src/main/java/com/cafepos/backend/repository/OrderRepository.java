package com.cafepos.backend.repository;

import com.cafepos.backend.entity.Order;
import com.cafepos.backend.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findFirstByCafeTableIdAndStatusInOrderByCreatedAtDesc(Long tableId, Collection<OrderStatus> statuses);

    List<Order> findAllByOrderByCreatedAtDesc();

    List<Order> findByCreatedAtBetweenOrderByCreatedAtDesc(LocalDateTime start, LocalDateTime end);

    List<Order> findByCafeTableIdOrderByCreatedAtDesc(Long tableId);
}
