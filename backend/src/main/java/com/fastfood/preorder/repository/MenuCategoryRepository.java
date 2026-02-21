package com.fastfood.preorder.repository;

import com.fastfood.preorder.entity.MenuCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MenuCategoryRepository extends JpaRepository<MenuCategory, Integer> {
    Optional<MenuCategory> findByCategoryName(String categoryName);
}