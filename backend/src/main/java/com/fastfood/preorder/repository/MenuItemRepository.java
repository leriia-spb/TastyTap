package com.fastfood.preorder.repository;

import com.fastfood.preorder.entity.MenuItem;
import com.fastfood.preorder.entity.MenuCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {
    List<MenuItem> findByCategory(MenuCategory category);
    List<MenuItem> findByIsAvailable(Boolean isAvailable);
    List<MenuItem> findByCategoryAndIsAvailable(MenuCategory category, Boolean isAvailable);
    List<MenuItem> findByItemNameContainingIgnoreCase(String itemName);
}