package com.cowork.management.controller;

import com.cowork.management.model.entity.Reservation;
import com.cowork.management.service.ReservationService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reservations")
@CrossOrigin(origins = "http://localhost:3000")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    @PostMapping
    public ResponseEntity<Reservation> createReservation(@RequestBody Reservation reservation) {
        return ResponseEntity.ok(reservationService.saveReservation(reservation));
    }

    @GetMapping("/busy-slots")
    public List<String> getBusySlots(
            @RequestParam Long spaceId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime date) {
        
        List<Reservation> reservations = reservationService.getBusyReservations(spaceId, date);

        return reservations.stream()
                .map(res -> res.getHeureDebut().toLocalTime().toString().substring(0, 5))
                .collect(Collectors.toList());
    }

    // Fixed: Ensure the parameter name matches what your frontend sends
    @GetMapping("/me")
    public ResponseEntity<List<Reservation>> getMyReservations(@RequestParam("userId") Long userId) {
        List<Reservation> myReservations = reservationService.getReservationsByUserId(userId);
        return ResponseEntity.ok(myReservations);
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<Reservation> cancelReservation(@PathVariable Long id) {
        Reservation updatedReservation = reservationService.cancelReservation(id);
        return ResponseEntity.ok(updatedReservation);
    }
    
    // CRITICAL FIX: Changed mapping from "/admin/all" to "/all" 
    // to match your frontend request seen in the network tab
    @GetMapping("/all")
    public ResponseEntity<List<Reservation>> getAllReservations() {
        List<Reservation> allReservations = reservationService.getAllReservations();
        
        // Debug line: check your IntelliJ/Eclipse console to see if this prints 12
        System.out.println("Found reservations: " + allReservations.size());
        
        return ResponseEntity.ok(allReservations);
    }
}