package com.cowork.management.service;

import com.cowork.management.repository.ReservationRepository;
import com.cowork.management.repository.SpaceRepository;
import com.cowork.management.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;

@Service
public class DashboardService {

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private SpaceRepository spaceRepository;

    @Autowired
    private UserRepository userRepository;

    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        
        // 1. Fetch real counts
        long totalReservations = reservationRepository.count();
        long totalUsers = userRepository.count();
        long totalSpaces = spaceRepository.count();

        // 2. Calculate total revenue using the field in your Reservation entity
        Double totalRevenue = reservationRepository.findAll()
                .stream()
                .filter(res -> res.getMontantTotal() != null)
                .mapToDouble(res -> res.getMontantTotal())
                .sum();

        // 3. Calculate occupancy rate (reservations vs total spaces available)
        double occupancyRate = totalSpaces > 0 ? ((double) totalReservations / (totalSpaces * 10)) * 100 : 0; 
        // Note: I multiplied totalSpaces by 10 as a mock "slots per space" to keep the % realistic

        stats.put("totalReservations", totalReservations);
        stats.put("totalRevenue", totalRevenue);
        stats.put("occupancyRate", Math.round(occupancyRate));
        stats.put("totalUsers", totalUsers);
        
        return stats;
    }
}