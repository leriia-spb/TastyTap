package com.fastfood.preorder.repository;

import com.fastfood.preorder.entity.TimeSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface TimeSlotRepository extends JpaRepository<TimeSlot, Long> {
    List<TimeSlot> findBySlotDate(LocalDate slotDate);

    @Query("SELECT t FROM TimeSlot t WHERE t.slotDate = :date AND t.availableCapacity > 0 AND t.isActive = true")
    List<TimeSlot> findAvailableSlotsByDate(LocalDate date);

    List<TimeSlot> findBySlotDateAndIsActive(LocalDate slotDate, Boolean isActive);
}