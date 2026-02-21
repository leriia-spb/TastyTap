package com.fastfood.preorder.service;

import com.fastfood.preorder.entity.Role;
import com.fastfood.preorder.entity.RoleType;
import com.fastfood.preorder.entity.User;
import com.fastfood.preorder.repository.RoleRepository;
import com.fastfood.preorder.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;

@Service
public class AuthenticationService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Transactional
    public User registerNewUser(String username, String email, String password, String phoneNumber) {
        if (userRepository.existsByUsername(username)) {
            throw new RuntimeException("Username already in use");
        }

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already in use");
        }

        User newUser = new User(username, email, passwordEncoder.encode(password));
        newUser.setPhoneNumber(phoneNumber);

        Set<Role> userRoles = new HashSet<>();
        Role defaultRole = roleRepository.findByRoleName(RoleType.ROLE_CUSTOMER)
                .orElseThrow(() -> new RuntimeException("Default role not found"));
        userRoles.add(defaultRole);
        newUser.setRoles(userRoles);

        return userRepository.save(newUser);
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
    }
}