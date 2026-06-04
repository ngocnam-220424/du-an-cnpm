package com.cafepos.backend.repository;

import com.cafepos.backend.entity.MenuCategory;
import com.cafepos.backend.entity.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {

    List<MenuItem> findAllByStatusNotOrderByCategoryAscNameAsc(com.cafepos.backend.entity.MenuItemStatus status);

    List<MenuItem> findByCategoryAndStatusNotOrderByNameAsc(MenuCategory category, com.cafepos.backend.entity.MenuItemStatus status);
}
