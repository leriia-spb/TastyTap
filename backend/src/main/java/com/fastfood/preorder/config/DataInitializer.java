package com.fastfood.preorder.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private DataInitializationService initService;

    @Override
    public void run(String... args) throws Exception {
        initService.initializeRoles();
        initService.initializeUsers();
        initService.initializeCategories();
        initService.initializeMenuItems();
        initService.initializeTimeSlots();
    }
}