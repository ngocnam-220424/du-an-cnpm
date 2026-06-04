package com.cafepos.backend.repository;

import com.cafepos.backend.entity.InventoryTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InventoryTransactionRepository extends JpaRepository<InventoryTransaction, Long> {

    List<InventoryTransaction> findTop100ByOrderByCreatedAtDesc();
}
