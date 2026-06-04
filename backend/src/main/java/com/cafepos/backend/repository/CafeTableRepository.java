package com.cafepos.backend.repository;

import com.cafepos.backend.entity.CafeTable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CafeTableRepository extends JpaRepository<CafeTable, Long> {

    Optional<CafeTable> findByName(String name);
}
