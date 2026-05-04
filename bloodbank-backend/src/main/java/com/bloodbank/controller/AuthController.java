package com.bloodbank.controller;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bloodbank.dto.LoginRequest;
import com.bloodbank.dto.LoginResponse;
import com.bloodbank.dto.RegisterDonorRequest;
import com.bloodbank.dto.UserDto;
import com.bloodbank.model.Donor;
import com.bloodbank.model.User;
import com.bloodbank.model.UserRole;
import com.bloodbank.repository.DonorRepository;
import com.bloodbank.repository.UserRepository;
import com.bloodbank.security.JwtTokenProvider;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000", "http://localhost:5174"})
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private DonorRepository donorRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        try {
            String emailOrUsername = loginRequest.getEmail() != null ?
                loginRequest.getEmail() : loginRequest.getUsername();

            Optional<User> userOptional = userRepository.findByEmailOrUsername(emailOrUsername, emailOrUsername);

            if (!userOptional.isPresent()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("{\"error\": \"Invalid email or password\"}");
            }

            User user = userOptional.get();

            if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("{\"error\": \"Invalid email or password\"}");
            }

            if (!user.isActive()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("{\"error\": \"User account is inactive\"}");
            }

            String token = jwtTokenProvider.generateToken(user);

            // Convert UserRole enum to String for DTO
            UserDto userDto = new UserDto(
                user.getId(),
                user.getEmail(),
                user.getName(),
                user.getRole() != null ? user.getRole().name() : null
            );
            userDto.setUsername(user.getUsername());
            userDto.setPhone(user.getPhone());
            userDto.setHospitalId(user.getHospitalId());
            userDto.setIsActive(user.isActive());
            userDto.setCreatedAt(user.getCreatedAt());

            LoginResponse response = new LoginResponse(
                token,
                userDto,
                jwtTokenProvider.getExpirationTime()
            );

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("{\"error\": \"Login failed: " + e.getMessage() + "\"}");
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        return ResponseEntity.ok("{\"message\": \"Logged out successfully\"}");
    }

    @PostMapping("/register/donor")
    @Transactional
    public ResponseEntity<?> registerDonor(@RequestBody RegisterDonorRequest request) {
        try {
            if (request.getEmail() == null || request.getEmail().isBlank()) {
                return ResponseEntity.badRequest().body("{\"error\": \"Email is required\"}");
            }
            if (request.getPassword() == null || request.getPassword().isBlank()) {
                return ResponseEntity.badRequest().body("{\"error\": \"Password is required\"}");
            }
            if (request.getPhone() == null || request.getPhone().isBlank()) {
                return ResponseEntity.badRequest().body("{\"error\": \"Phone is required\"}");
            }
            String email = request.getEmail().trim().toLowerCase();
            String phone = request.getPhone().trim();
            String username = email.contains("@") ? email.substring(0, email.indexOf('@')) : email;

            // Check if email already registered as user
            if (userRepository.existsByEmail(email)) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body("{\"error\": \"Email already registered\"}");
            }
            if (userRepository.existsByUsername(username)) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body("{\"error\": \"Username already registered\"}");
            }
            if (donorRepository.existsByEmail(email)) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body("{\"error\": \"Donor email already registered\"}");
            }
            if (donorRepository.existsByContactNumber(phone)) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body("{\"error\": \"Donor phone already registered\"}");
            }

            // Create donor record
            Donor donor = new Donor();
            donor.setDonorId("D" + System.currentTimeMillis());
            donor.setName(request.getName());
            donor.setAge(request.getAge());
            donor.setGender(request.getGender());
            donor.setBloodGroup(request.getBloodGroup());
            donor.setContactNumber(phone);
            donor.setEmail(email);
            donor.setTotalDonations(0);
            donor.setIsActive(true);
            donorRepository.save(donor);

            // Create login user account for donor
            User user = new User();
            user.setEmail(email);
            user.setUsername(username);
            user.setPassword(passwordEncoder.encode(request.getPassword()));
            user.setName(request.getName());
            user.setPhone(phone);
            user.setRole(UserRole.DONOR);
            user.setActive(true);
            user.setCreatedAt(LocalDateTime.now());
            user.setUpdatedAt(LocalDateTime.now());
            User savedUser = userRepository.save(user);

            String token = jwtTokenProvider.generateToken(savedUser);
            UserDto userDto = new UserDto(
                savedUser.getId(),
                savedUser.getEmail(),
                savedUser.getName(),
                savedUser.getRole().name()
            );
            userDto.setUsername(savedUser.getUsername());
            userDto.setPhone(savedUser.getPhone());
            userDto.setIsActive(savedUser.isActive());
            userDto.setCreatedAt(savedUser.getCreatedAt());

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new LoginResponse(token, userDto, jwtTokenProvider.getExpirationTime()));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("{\"error\": \"Registration failed: " + e.getMessage() + "\"}");
        }
    }

    @GetMapping("/validate")
    public ResponseEntity<?> validateToken(@RequestHeader(value = "Authorization", required = false) String token) {
        if (token == null || !token.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("{\"error\": \"Token is invalid\"}");
        }

        String jwtToken = token.substring(7);
        if (jwtTokenProvider.validateToken(jwtToken)) {
            return ResponseEntity.ok("{\"valid\": true}");
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("{\"error\": \"Token is invalid\"}");
        }
    }
}
