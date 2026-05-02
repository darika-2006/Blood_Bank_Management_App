package com.bloodbank.config;

import java.time.LocalDateTime;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.bloodbank.model.User;
import com.bloodbank.model.UserRole;
import com.bloodbank.repository.UserRepository;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initializeData(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            // Check if users already exist
            if (userRepository.count() == 0) {
                // Create admin user
                User admin = new User();
                admin.setEmail("admin@bloodbank.com");
                admin.setUsername("admin");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setName("Admin User");
                admin.setPhone("1234567890");
                admin.setRole(UserRole.ADMIN);
                admin.setActive(true);
                admin.setCreatedAt(LocalDateTime.now());
                admin.setUpdatedAt(LocalDateTime.now());
                userRepository.save(admin);

                // Create hospital admin user
                User hospitalAdmin = new User();
                hospitalAdmin.setEmail("hospital@bloodbank.com");
                hospitalAdmin.setUsername("hospital");
                hospitalAdmin.setPassword(passwordEncoder.encode("hospital123"));
                hospitalAdmin.setName("Hospital Admin");
                hospitalAdmin.setPhone("0987654321");
                hospitalAdmin.setRole(UserRole.HOSPITAL_ADMIN);
                hospitalAdmin.setHospitalId(1L);
                hospitalAdmin.setActive(true);
                hospitalAdmin.setCreatedAt(LocalDateTime.now());
                hospitalAdmin.setUpdatedAt(LocalDateTime.now());
                userRepository.save(hospitalAdmin);

                User staff = new User();
                staff.setEmail("staff@bloodbank.com");
                staff.setUsername("staff");
                staff.setPassword(passwordEncoder.encode("staff123"));
                staff.setName("Blood Bank Staff");
                staff.setPhone("555-0003");
                staff.setRole(UserRole.BLOOD_BANK_STAFF);
                staff.setActive(true);
                staff.setCreatedAt(LocalDateTime.now());
                staff.setUpdatedAt(LocalDateTime.now());
                userRepository.save(staff);

                System.out.println("Default users created successfully!");
            }
        };
    }
}
