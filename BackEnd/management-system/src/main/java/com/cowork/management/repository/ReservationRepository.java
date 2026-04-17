package com.cowork.management.repository;

import com.cowork.management.model.entity.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    // Renamed and simplified to find any reservation within a day range
    @Query("SELECT r FROM Reservation r WHERE r.space.id = :spaceId " +
           "AND r.date >= :startOfDay AND r.date <= :endOfDay " +
           "AND r.statut != 'ANNULEE'")
    List<Reservation> findActiveReservationsForDay(
        @Param("spaceId") Long spaceId, 
        @Param("startOfDay") LocalDateTime startOfDay, 
        @Param("endOfDay") LocalDateTime endOfDay
    );

    List<Reservation> findByUserId(Long userId);
    
    // Kept for single-slot validation checks
    List<Reservation> findBySpaceIdAndDate(Long spaceId, LocalDateTime date);
}