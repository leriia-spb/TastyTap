package com.fastfood.preorder.repository;

import com.fastfood.preorder.entity.Role;
import com.fastfood.preorder.entity.RoleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RoleRepository extends JpaRepository<Role, Integer> {
    Optional<Role> findByRoleName(RoleType roleName);
}