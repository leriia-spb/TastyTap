package com.fastfood.preorder.repository;

import com.fastfood.preorder.entity.OrderStatusHistory;
import com.fastfood.preorder.entity.PreOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderStatusHistoryRepository extends JpaRepository<OrderStatusHistory, Long> {
    List<OrderStatusHistory> findByOrderOrderByChangedAtDesc(PreOrder order);
}