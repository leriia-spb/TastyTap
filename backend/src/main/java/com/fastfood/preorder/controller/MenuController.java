package com.fastfood.preorder.controller;

import com.fastfood.preorder.entity.MenuCategory;
import com.fastfood.preorder.entity.MenuItem;
import com.fastfood.preorder.entity.TimeSlot;
import com.fastfood.preorder.repository.TimeSlotRepository;
import com.fastfood.preorder.service.MenuService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/menu")
@CrossOrigin(origins = "*")
public class MenuController {

    @Autowired
    private MenuService menuService;

    @Autowired
    private TimeSlotRepository timeSlotRepository;

    @GetMapping("/items")
    public ResponseEntity<List<MenuItem>> getAllMenuItems() {
        return ResponseEntity.ok(menuService.getAllAvailableMenuItems());
    }

    @GetMapping("/items/{id}")
    public ResponseEntity<MenuItem> getMenuItem(@PathVariable Long id) {
        return ResponseEntity.ok(menuService.getMenuItemById(id));
    }

    @GetMapping("/categories")
    public ResponseEntity<List<MenuCategory>> getAllCategories() {
        return ResponseEntity.ok(menuService.getAllCategories());
    }

    @GetMapping("/categories/{categoryId}/items")
    public ResponseEntity<List<MenuItem>> getItemsByCategory(@PathVariable Integer categoryId) {
        return ResponseEntity.ok(menuService.getMenuItemsByCategory(categoryId));
    }

    @GetMapping("/timeslots/available")
    public ResponseEntity<List<TimeSlot>> getAvailableTimeSlots() {
        LocalDate today = LocalDate.now();
        LocalDate tomorrow = today.plusDays(1);
        LocalDate dayAfterTomorrow = today.plusDays(2);
        java.time.LocalTime currentTime = java.time.LocalTime.now();

        List<TimeSlot> slots = timeSlotRepository.findAll().stream()
            .filter(slot -> {
                LocalDate slotDate = slot.getSlotDate();
                // Exclude past dates
                if (slotDate.isBefore(today)) {
                    return false;
                }
                // For today, exclude past time slots
                if (slotDate.equals(today) && slot.getStartTime().isBefore(currentTime)) {
                    return false;
                }
                // Only show slots for today, tomorrow, and day after tomorrow
                return (slotDate.equals(today) || slotDate.equals(tomorrow) || slotDate.equals(dayAfterTomorrow))
                    && slot.getIsActive()
                    && slot.getAvailableCapacity() > 0;
            })
            .collect(Collectors.toList());

        return ResponseEntity.ok(slots);
    }
}