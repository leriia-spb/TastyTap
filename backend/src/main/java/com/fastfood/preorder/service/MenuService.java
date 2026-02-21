package com.fastfood.preorder.service;

import com.fastfood.preorder.entity.MenuCategory;
import com.fastfood.preorder.entity.MenuItem;
import com.fastfood.preorder.repository.MenuCategoryRepository;
import com.fastfood.preorder.repository.MenuItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MenuService {

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private MenuCategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public List<MenuItem> getAllAvailableMenuItems() {
        return menuItemRepository.findByIsAvailable(true);
    }

    @Transactional(readOnly = true)
    public List<MenuItem> getMenuItemsByCategory(Integer categoryId) {
        MenuCategory category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        return menuItemRepository.findByCategoryAndIsAvailable(category, true);
    }

    @Transactional(readOnly = true)
    public MenuItem getMenuItemById(Long itemId) {
        return menuItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Menu item not found"));
    }

    @Transactional(readOnly = true)
    public List<MenuCategory> getAllCategories() {
        return categoryRepository.findAll();
    }
}