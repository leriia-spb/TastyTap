package com.fastfood.preorder.config;

import com.fastfood.preorder.entity.*;
import com.fastfood.preorder.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.HashSet;
import java.util.Set;

@Service
public class DataInitializationService {

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MenuCategoryRepository categoryRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private TimeSlotRepository timeSlotRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Transactional
    public void initializeRoles() {
        if (roleRepository.count() == 0) {
            roleRepository.save(new Role(RoleType.ROLE_GUEST));
            roleRepository.save(new Role(RoleType.ROLE_CUSTOMER));
            roleRepository.save(new Role(RoleType.ROLE_MANAGER));
            roleRepository.save(new Role(RoleType.ROLE_ADMIN));
            System.out.println("Roles initialized");
        }
    }

    @Transactional
    public void initializeUsers() {
        if (userRepository.count() == 0) {
            // Ensure roles exist, create if needed
            Role guestRole = roleRepository.findByRoleName(RoleType.ROLE_GUEST)
                .orElseGet(() -> roleRepository.save(new Role(RoleType.ROLE_GUEST)));
            Role customerRole = roleRepository.findByRoleName(RoleType.ROLE_CUSTOMER)
                .orElseGet(() -> roleRepository.save(new Role(RoleType.ROLE_CUSTOMER)));
            Role managerRole = roleRepository.findByRoleName(RoleType.ROLE_MANAGER)
                .orElseGet(() -> roleRepository.save(new Role(RoleType.ROLE_MANAGER)));
            Role adminRole = roleRepository.findByRoleName(RoleType.ROLE_ADMIN)
                .orElseGet(() -> roleRepository.save(new Role(RoleType.ROLE_ADMIN)));

            // Create admin user
            User admin = new User("admin", "admin@fastfood.com", passwordEncoder.encode("admin123"));
            admin.setPhoneNumber("+1234567890");
            Set<Role> adminRoles = new HashSet<>();
            adminRoles.add(adminRole);
            adminRoles.add(customerRole);
            admin.setRoles(adminRoles);
            userRepository.save(admin);

            // Create manager user
            User manager = new User("manager", "manager@fastfood.com", passwordEncoder.encode("manager123"));
            manager.setPhoneNumber("+1234567891");
            Set<Role> managerRoles = new HashSet<>();
            managerRoles.add(managerRole);
            managerRoles.add(customerRole);
            manager.setRoles(managerRoles);
            userRepository.save(manager);

            // Create regular customer
            User customer = new User("customer", "customer@example.com", passwordEncoder.encode("customer123"));
            customer.setPhoneNumber("+1234567892");
            Set<Role> customerRoles = new HashSet<>();
            customerRoles.add(customerRole);
            customer.setRoles(customerRoles);
            userRepository.save(customer);

            // Create user for testing
            User user = new User("user", "user@example.com", passwordEncoder.encode("password"));
            user.setPhoneNumber("+1234567893");
            Set<Role> userRoles = new HashSet<>();
            userRoles.add(customerRole);
            user.setRoles(userRoles);
            userRepository.save(user);

            System.out.println("Users initialized");
        }
    }

    @Transactional
    public void initializeCategories() {
        if (categoryRepository.count() == 0) {
            categoryRepository.save(new MenuCategory("Burgers", "Delicious burgers with various toppings"));
            categoryRepository.save(new MenuCategory("Sides", "French fries, onion rings, and more"));
            categoryRepository.save(new MenuCategory("Drinks", "Soft drinks, juices, and shakes"));
            categoryRepository.save(new MenuCategory("Desserts", "Sweet treats and ice cream"));
            categoryRepository.save(new MenuCategory("Salads", "Fresh and healthy salad options"));
            System.out.println("Categories initialized");
        }
    }

    @Transactional
    public void initializeMenuItems() {
        if (menuItemRepository.count() == 0) {
            MenuCategory burgers = categoryRepository.findByCategoryName("Burgers").orElseThrow();
            MenuCategory sides = categoryRepository.findByCategoryName("Sides").orElseThrow();
            MenuCategory drinks = categoryRepository.findByCategoryName("Drinks").orElseThrow();
            MenuCategory desserts = categoryRepository.findByCategoryName("Desserts").orElseThrow();

            // Burgers
            MenuItem burger1 = new MenuItem(
                "Classic Cheeseburger",
                "Beef patty with cheese, lettuce, tomato, and special sauce",
                new BigDecimal("8.99"),
                burgers
            );
            burger1.setPreparationTimeMinutes(10);
            burger1.setImageUrl("/images/classic-cheeseburger.jpg");
            menuItemRepository.save(burger1);

            MenuItem burger2 = new MenuItem(
                "Double Bacon Burger",
                "Two beef patties with bacon, cheese, and BBQ sauce",
                new BigDecimal("12.99"),
                burgers
            );
            burger2.setPreparationTimeMinutes(12);
            burger2.setImageUrl("/images/double-bacon-burger.jpg");
            menuItemRepository.save(burger2);

            MenuItem burger3 = new MenuItem(
                "Chicken Burger",
                "Crispy chicken breast with mayo and pickles",
                new BigDecimal("9.49"),
                burgers
            );
            burger3.setPreparationTimeMinutes(10);
            burger3.setImageUrl("/images/chicken-burger.jpg");
            menuItemRepository.save(burger3);

            // Sides
            MenuItem side1 = new MenuItem(
                "French Fries",
                "Crispy golden french fries",
                new BigDecimal("3.49"),
                sides
            );
            side1.setPreparationTimeMinutes(5);
            side1.setImageUrl("/images/french-fries.jpg");
            menuItemRepository.save(side1);

            MenuItem side2 = new MenuItem(
                "Onion Rings",
                "Crispy battered onion rings",
                new BigDecimal("4.49"),
                sides
            );
            side2.setPreparationTimeMinutes(6);
            side2.setImageUrl("/images/onion-rings.jpg");
            menuItemRepository.save(side2);

            // Drinks
            MenuItem drink1 = new MenuItem(
                "Cola",
                "Refreshing cola drink",
                new BigDecimal("2.49"),
                drinks
            );
            drink1.setPreparationTimeMinutes(1);
            drink1.setImageUrl("/images/cola.jpg");
            menuItemRepository.save(drink1);

            MenuItem drink2 = new MenuItem(
                "Milkshake",
                "Creamy vanilla milkshake",
                new BigDecimal("4.99"),
                drinks
            );
            drink2.setPreparationTimeMinutes(3);
            drink2.setImageUrl("/images/milkshake.jpg");
            menuItemRepository.save(drink2);

            // Desserts
            MenuItem dessert1 = new MenuItem(
                "Apple Pie",
                "Warm apple pie with cinnamon",
                new BigDecimal("3.99"),
                desserts
            );
            dessert1.setPreparationTimeMinutes(2);
            dessert1.setImageUrl("/images/apple-pie.jpg");
            menuItemRepository.save(dessert1);

            System.out.println("Menu items initialized");
        }
    }

    @Transactional
    public void initializeTimeSlots() {
        if (timeSlotRepository.count() == 0) {
            LocalDate today = LocalDate.now();
            LocalDate tomorrow = today.plusDays(1);

            // Create time slots for today and tomorrow
            for (LocalDate date : new LocalDate[]{today, tomorrow}) {
                // Morning slots (10:00 - 12:00)
                createTimeSlot(date, LocalTime.of(10, 0), LocalTime.of(10, 15), 5);
                createTimeSlot(date, LocalTime.of(10, 15), LocalTime.of(10, 30), 5);
                createTimeSlot(date, LocalTime.of(10, 30), LocalTime.of(10, 45), 5);
                createTimeSlot(date, LocalTime.of(10, 45), LocalTime.of(11, 0), 5);
                createTimeSlot(date, LocalTime.of(11, 0), LocalTime.of(11, 15), 5);
                createTimeSlot(date, LocalTime.of(11, 15), LocalTime.of(11, 30), 5);
                createTimeSlot(date, LocalTime.of(11, 30), LocalTime.of(11, 45), 5);
                createTimeSlot(date, LocalTime.of(11, 45), LocalTime.of(12, 0), 5);

                // Lunch slots (12:00 - 14:00)
                createTimeSlot(date, LocalTime.of(12, 0), LocalTime.of(12, 15), 10);
                createTimeSlot(date, LocalTime.of(12, 15), LocalTime.of(12, 30), 10);
                createTimeSlot(date, LocalTime.of(12, 30), LocalTime.of(12, 45), 10);
                createTimeSlot(date, LocalTime.of(12, 45), LocalTime.of(13, 0), 10);
                createTimeSlot(date, LocalTime.of(13, 0), LocalTime.of(13, 15), 10);
                createTimeSlot(date, LocalTime.of(13, 15), LocalTime.of(13, 30), 10);
                createTimeSlot(date, LocalTime.of(13, 30), LocalTime.of(13, 45), 10);
                createTimeSlot(date, LocalTime.of(13, 45), LocalTime.of(14, 0), 10);

                // Evening slots (18:00 - 21:00)
                createTimeSlot(date, LocalTime.of(18, 0), LocalTime.of(18, 15), 8);
                createTimeSlot(date, LocalTime.of(18, 15), LocalTime.of(18, 30), 8);
                createTimeSlot(date, LocalTime.of(18, 30), LocalTime.of(18, 45), 8);
                createTimeSlot(date, LocalTime.of(18, 45), LocalTime.of(19, 0), 8);
                createTimeSlot(date, LocalTime.of(19, 0), LocalTime.of(19, 15), 8);
                createTimeSlot(date, LocalTime.of(19, 15), LocalTime.of(19, 30), 8);
                createTimeSlot(date, LocalTime.of(19, 30), LocalTime.of(19, 45), 8);
                createTimeSlot(date, LocalTime.of(19, 45), LocalTime.of(20, 0), 8);
                createTimeSlot(date, LocalTime.of(20, 0), LocalTime.of(20, 15), 8);
                createTimeSlot(date, LocalTime.of(20, 15), LocalTime.of(20, 30), 8);
                createTimeSlot(date, LocalTime.of(20, 30), LocalTime.of(20, 45), 8);
                createTimeSlot(date, LocalTime.of(20, 45), LocalTime.of(21, 0), 8);
            }

            System.out.println("Time slots initialized");
        }
    }

    private void createTimeSlot(LocalDate date, LocalTime startTime, LocalTime endTime, int capacity) {
        TimeSlot slot = new TimeSlot(date, startTime, endTime, capacity);
        timeSlotRepository.save(slot);
    }
}