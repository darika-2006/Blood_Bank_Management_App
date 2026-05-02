package com.bloodbank.service;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.bloodbank.dto.LoginRequest;
import com.bloodbank.dto.LoginResponse;
import com.bloodbank.dto.UserDto;
import com.bloodbank.model.User;
import com.bloodbank.model.UserRole;
import com.bloodbank.repository.UserRepository;
import com.bloodbank.security.JwtTokenProvider;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    public LoginResponse login(LoginRequest loginRequest) throws Exception {
        String login = loginRequest.getEmail();
        Optional<User> userOpt = userRepository.findByEmailOrUsername(login, login);
        
        if (!userOpt.isPresent()) {
            throw new Exception("Invalid email or password");
        }

        User user = userOpt.get();
        
        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            throw new Exception("Invalid email or password");
        }

        if (!user.isActive()) {
            throw new Exception("User account is inactive");
        }

        String token = jwtTokenProvider.generateToken(user);
        long expiresIn = jwtTokenProvider.getExpirationTime();

        UserDto userDto = convertToDto(user);

        return new LoginResponse(token, userDto, expiresIn);
    }

    public void logout(String token) {
        // Logout is handled by client removing the token
    }

    public boolean validateToken(String token) {
        try {
            return jwtTokenProvider.validateToken(token);
        } catch (Exception e) {
            return false;
        }
    }

    public User registerUser(User user, UserRole role) throws Exception {
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new Exception("Email already registered");
        }
        if (user.getUsername() != null && userRepository.existsByUsername(user.getUsername())) {
            throw new Exception("Username already registered");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole(role);
        user.setActive(true);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());

        return userRepository.save(user);
    }

    public User getUserById(Long id) throws Exception {
        Optional<User> user = userRepository.findById(id);
        if (!user.isPresent()) {
            throw new Exception("User not found");
        }
        return user.get();
    }

    public User getUserByEmail(String email) throws Exception {
        Optional<User> user = userRepository.findByEmail(email);
        if (!user.isPresent()) {
            throw new Exception("User not found");
        }
        return user.get();
    }

    private UserDto convertToDto(User user) {
        UserDto dto = new UserDto();
        dto.setId(user.getId());
        dto.setEmail(user.getEmail());
        dto.setUsername(user.getUsername());
        dto.setName(user.getName());
        dto.setPhone(user.getPhone());
        dto.setRole(user.getRole() != null ? user.getRole().name() : null);
        dto.setHospitalId(user.getHospitalId());
        dto.setIsActive(user.isActive());
        return dto;
    }
}
