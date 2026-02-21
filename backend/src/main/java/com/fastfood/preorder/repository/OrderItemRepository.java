package com.fastfood.preorder.repository;

import com.fastfood.preorder.entity.OrderItem;
import com.fastfood.preorder.entity.PreOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    List<OrderItem> findByOrder(PreOrder order);
}