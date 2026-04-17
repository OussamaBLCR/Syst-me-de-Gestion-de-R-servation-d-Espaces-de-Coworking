package com.cowork.management.controller;

import com.cowork.management.model.dto.AuthRequest;
import com.cowork.management.model.entity.User;
import com.cowork.management.security.JwtUtils;
import com.cowork.management.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtils jwtUtils;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        try {
           
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

            
            SecurityContextHolder.getContext().setAuthentication(authentication);

            
            User user = userService.findByEmail(request.getEmail());

            
            if (user != null && !user.isEnabled()) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Votre compte n'est pas encore activé. Veuillez vérifier votre email.");
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
            }

          
            String jwt = jwtUtils.generateTokenFromUsername(user.getEmail());

            Map<String, Object> response = new HashMap<>();
            response.put("accessToken", jwt); 
            response.put("email", user.getEmail());
            response.put("role", user.getRole());
            response.put("user", user);
            
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", "Email ou mot de passe incorrect");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(errorResponse);
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        try {
            if (userService.findByEmail(user.getEmail()) != null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Cet email est déjà utilisé");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
            }

            
            user.setRole("ROLE_MEMBER");
            
            
            User savedUser = userService.registerUser(user);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Inscription réussie ! Veuillez vérifier votre email.");
            response.put("user", savedUser);
            
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de l'inscription: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    @GetMapping("/verify")
    public ResponseEntity<?> verifyUser(@RequestParam("token") String token) {
        User user = userService.findByVerificationToken(token);
        if (user == null) {
            return ResponseEntity.badRequest().body("Lien invalide.");
        }
        
        user.setEnabled(true); 
        user.setVerificationToken(null);
        userService.saveUser(user);
        
        return ResponseEntity.ok("Compte activé ! Vous pouvez maintenant vous connecter.");
    }
}