package com.cowork.management.service;

import com.cowork.management.model.entity.Reservation;
import com.cowork.management.repository.ReservationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class ReservationService {

    private final ReservationRepository reservationRepository;

    public ReservationService(ReservationRepository reservationRepository) {
        this.reservationRepository = reservationRepository;
    }

    @Transactional
    public Reservation saveReservation(Reservation reservation) {
        // Validation check for exact slot
        boolean alreadyReserved = reservationRepository
                .findBySpaceIdAndDate(reservation.getSpace().getId(), reservation.getDate())
                .stream()
                .anyMatch(r -> !"ANNULEE".equals(r.getStatut()));

        if (alreadyReserved) {
            throw new RuntimeException("Ce créneau est déjà réservé pour cet espace.");
        }

        if (reservation.getStatut() == null) {
            reservation.setStatut("CONFIRMED");
        }
        
        return reservationRepository.save(reservation);
    }

    // FIX: This now finds ALL reservations for the chosen day
    public List<Reservation> getBusyReservations(Long spaceId, LocalDateTime date) {
        LocalDateTime startOfDay = date.with(LocalTime.MIN);
        LocalDateTime endOfDay = date.with(LocalTime.MAX);
        
        return reservationRepository.findActiveReservationsForDay(spaceId, startOfDay, endOfDay);
    }

    public List<Reservation> getReservationsByUserId(Long userId) {
        return reservationRepository.findByUserId(userId);
    }

    @Transactional
    public Reservation cancelReservation(Long id) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Réservation non trouvée avec l'ID: " + id));
        
        reservation.setStatut("ANNULEE");
        return reservationRepository.save(reservation);
    }

    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll();
    }
}