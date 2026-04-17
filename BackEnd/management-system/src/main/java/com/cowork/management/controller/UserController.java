package com.cowork.management.controller;

import com.cowork.management.model.dto.UserDTO;
import com.cowork.management.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:3000") // Required to let React talk to Spring
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // 1. Fetch all users for the Management Table
    @GetMapping
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserDTO> getUserProfile(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserProfile(id));
    }

    // 2. Requirement: Activation/Désactivation
    @PutMapping("/{id}/status")
    public ResponseEntity<Void> toggleStatus(@PathVariable Long id, @RequestBody Map<String, Boolean> payload) {
        userService.updateUserStatus(id, payload.get("active"));
        return ResponseEntity.ok().build();
    }

    // 3. Requirement: Attribution des rôles
    @PutMapping("/{id}/role")
    public ResponseEntity<Void> updateRole(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        userService.updateUserRole(id, payload.get("role"));
        return ResponseEntity.ok().build();
    }
}