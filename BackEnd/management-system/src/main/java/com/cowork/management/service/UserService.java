package com.cowork.management.service;

import com.cowork.management.model.dto.UserDTO;
import com.cowork.management.model.entity.User;
import com.cowork.management.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder; // Add this
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;

    @Autowired
    private JavaMailSender mailSender;

    // 1. Inject the PasswordEncoder from your SecurityConfig
    @Autowired
    private PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<UserDTO> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public User findByEmail(String email) {
        return userRepository.findByEmail(email).orElse(null);
    }

    public User findByVerificationToken(String token) {
        return userRepository.findByVerificationToken(token).orElse(null);
    }

    public UserDTO getUserProfile(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return convertToDTO(user);
    }

    public void updateUserStatus(Long id, Boolean active) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setActif(active); 
        userRepository.save(user);
    }

    public void updateUserRole(Long id, String role) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole(role); 
        userRepository.save(user);
    }

    public User registerUser(User user) {
        
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        
        
        String token = UUID.randomUUID().toString();
        user.setVerificationToken(token);
        
        
        user.setEnabled(false); 
        
        
        User savedUser = userRepository.save(user);
        sendVerificationEmail(savedUser);
        return savedUser;
    }

    private void sendVerificationEmail(User user) {
        String verifyUrl = "http://localhost:8080/api/auth/verify?token=" + user.getVerificationToken();
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(user.getEmail());
        message.setSubject("Confirmez votre inscription - CoWork");
        message.setText("Merci de votre inscription. Cliquez ici pour activer votre compte : " + verifyUrl);
        mailSender.send(message);
    }

    public User saveUser(User user) {
        return userRepository.save(user);
    }

    private UserDTO convertToDTO(User user) {
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setNom(user.getNom());
        dto.setPrenom(user.getPrenom());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole());
        dto.setActive(user.isActif()); 
        return dto;
    }
}