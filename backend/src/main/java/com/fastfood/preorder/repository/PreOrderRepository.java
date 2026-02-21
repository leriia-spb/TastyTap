package com.fastfood.preorder.repository;

import com.fastfood.preorder.entity.PreOrder;
import com.fastfood.preorder.entity.OrderStatus;
import com.fastfood.preorder.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PreOrderRepository extends JpaRepository<PreOrder, Long> {
    List<PreOrder> findByUser(User user);
    List<PreOrder> findByStatus(OrderStatus status);
    List<PreOrder> findByUserOrderByCreatedAtDesc(User user);
}