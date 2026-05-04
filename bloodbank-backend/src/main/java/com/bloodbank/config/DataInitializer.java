package com.bloodbank.config;

import java.time.LocalDate;
import java.time.LocalDateTime;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.bloodbank.model.User;
import com.bloodbank.model.UserRole;
import com.bloodbank.model.ActivityLog;
import com.bloodbank.model.AdminProfile;
import com.bloodbank.model.BloodRequest;
import com.bloodbank.model.BloodUnit;
import com.bloodbank.model.Donation;
import com.bloodbank.model.Donor;
import com.bloodbank.model.Hospital;
import com.bloodbank.repository.ActivityLogRepository;
import com.bloodbank.repository.AdminProfileRepository;
import com.bloodbank.repository.BloodRequestRepository;
import com.bloodbank.repository.BloodUnitRepository;
import com.bloodbank.repository.DonationRepository;
import com.bloodbank.repository.DonorRepository;
import com.bloodbank.repository.HospitalRepository;
import com.bloodbank.repository.UserRepository;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initializeData(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AdminProfileRepository adminProfileRepository,
            DonorRepository donorRepository,
            HospitalRepository hospitalRepository,
            BloodUnitRepository bloodUnitRepository,
            BloodRequestRepository bloodRequestRepository,
            DonationRepository donationRepository,
            ActivityLogRepository activityLogRepository) {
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

            if (adminProfileRepository.count() == 0) {
                AdminProfile admin = new AdminProfile();
                admin.setAdminId("A001");
                admin.setUsername("admin");
                admin.setName("System Administrator");
                admin.setContactNumber("555-0001");
                admin.setEmail("admin@bloodbank.com");
                adminProfileRepository.save(admin);
            }

            if (hospitalRepository.count() == 0) {
                hospitalRepository.save(hospital("H001", "City General Hospital", "555-0100", "hospital@bloodbank.com", "MG Road, Bengaluru"));
                hospitalRepository.save(hospital("H002", "Sunrise Multispeciality", "555-0101", "requests@sunrise.example", "Indiranagar, Bengaluru"));
                hospitalRepository.save(hospital("H003", "Metro Care Institute", "555-0102", "blooddesk@metrocare.example", "Whitefield, Bengaluru"));
                hospitalRepository.save(hospital("H004", "Lifeline Trauma Center", "555-0103", "er@lifeline.example", "Koramangala, Bengaluru"));
            }

            if (donorRepository.count() == 0) {
                donorRepository.save(donor("D001", "Ananya Rao", 28, "Female", "O+", "555-1101", "ananya.rao@example.com", "Jayanagar, Bengaluru", LocalDate.now().minusDays(86), 7));
                donorRepository.save(donor("D002", "Rahul Mehta", 34, "Male", "A+", "555-1102", "rahul.mehta@example.com", "HSR Layout, Bengaluru", LocalDate.now().minusDays(29), 4));
                donorRepository.save(donor("D003", "Priya Nair", 25, "Female", "B-", "555-1103", "priya.nair@example.com", "Malleshwaram, Bengaluru", LocalDate.now().minusDays(120), 3));
                donorRepository.save(donor("D004", "Arjun Singh", 31, "Male", "AB+", "555-1104", "arjun.singh@example.com", "JP Nagar, Bengaluru", null, 0));
                donorRepository.save(donor("D005", "Meera Iyer", 42, "Female", "O-", "555-1105", "meera.iyer@example.com", "Electronic City, Bengaluru", LocalDate.now().minusDays(61), 9));
                donorRepository.save(donor("D006", "Kiran Patel", 29, "Male", "A-", "555-1106", "kiran.patel@example.com", "Hebbal, Bengaluru", LocalDate.now().minusDays(75), 2));
            } else {
                for (Donor existing : donorRepository.findAll()) {
                    boolean changed = false;
                    if (existing.getDonorId() == null || existing.getDonorId().isBlank()) {
                        existing.setDonorId("D" + String.format("%03d", existing.getId()));
                        changed = true;
                    }
                    if (existing.getContactNumber() == null || existing.getContactNumber().isBlank()) {
                        existing.setContactNumber(existing.getPhone());
                        changed = true;
                    }
                    if (existing.getTotalDonations() == null) {
                        existing.setTotalDonations(0);
                        changed = true;
                    }
                    if (changed) {
                        donorRepository.save(existing);
                    }
                }
            }

            if (bloodUnitRepository.count() == 0) {
                bloodUnitRepository.save(unit("U001", "O+", 18, LocalDate.now().plusDays(24), "available"));
                bloodUnitRepository.save(unit("U002", "A+", 12, LocalDate.now().plusDays(18), "available"));
                bloodUnitRepository.save(unit("U003", "B+", 9, LocalDate.now().plusDays(11), "available"));
                bloodUnitRepository.save(unit("U004", "AB+", 6, LocalDate.now().plusDays(16), "available"));
                bloodUnitRepository.save(unit("U005", "O-", 4, LocalDate.now().plusDays(8), "available"));
                bloodUnitRepository.save(unit("U006", "A-", 5, LocalDate.now().plusDays(20), "available"));
                bloodUnitRepository.save(unit("U007", "B-", 3, LocalDate.now().plusDays(6), "available"));
                bloodUnitRepository.save(unit("U008", "AB-", 2, LocalDate.now().plusDays(14), "available"));
                bloodUnitRepository.save(unit("U009", "O+", 2, LocalDate.now().minusDays(2), "expired"));
            }

            if (bloodRequestRepository.count() == 0) {
                bloodRequestRepository.save(request("R001", "H001", "O+", 4, LocalDate.now().minusDays(2), "approved", "normal", null));
                bloodRequestRepository.save(request("R002", "H002", "O-", 2, LocalDate.now().minusDays(1), "pending", "emergency", null));
                bloodRequestRepository.save(request("R003", "H004", "B-", 1, LocalDate.now(), "pending", "emergency", null));
                bloodRequestRepository.save(request("R004", "H003", "A+", 3, LocalDate.now().minusDays(6), "fulfilled", "normal", LocalDate.now().minusDays(4)));
                bloodRequestRepository.save(request("R005", "H001", "AB+", 2, LocalDate.now().minusDays(3), "denied", "normal", null));
            }

            if (donationRepository.count() == 0) {
                donationRepository.save(donation("DN001", "D001", "Ananya Rao", "ananya.rao@example.com", "O+", "H001", "R001", 1, LocalDate.now().minusDays(86)));
                donationRepository.save(donation("DN002", "D005", "Meera Iyer", "meera.iyer@example.com", "O-", "H002", null, 1, LocalDate.now().minusDays(61)));
                donationRepository.save(donation("DN003", "D003", "Priya Nair", "priya.nair@example.com", "B-", "H004", null, 1, LocalDate.now().minusDays(120)));
            }

            if (activityLogRepository.count() == 0) {
                ActivityLog log = new ActivityLog();
                log.setLogId("L001");
                log.setUserId("system");
                log.setAction("DEMO_DATA_READY");
                log.setTimestamp(LocalDateTime.now());
                log.setDetails("PostgreSQL demo records initialized for donors, hospitals, inventory, requests, and donations.");
                activityLogRepository.save(log);
            }
        };
    }

    private Hospital hospital(String id, String name, String phone, String email, String address) {
        Hospital hospital = new Hospital();
        hospital.setHospitalId(id);
        hospital.setName(name);
        hospital.setContactNumber(phone);
        hospital.setEmail(email);
        hospital.setAddress(address);
        return hospital;
    }

    private Donor donor(String id, String name, int age, String gender, String bloodGroup, String phone, String email, String address, LocalDate lastDonation, int totalDonations) {
        Donor donor = new Donor();
        donor.setDonorId(id);
        donor.setName(name);
        donor.setAge(age);
        donor.setGender(gender);
        donor.setBloodGroup(bloodGroup);
        donor.setContactNumber(phone);
        donor.setEmail(email);
        donor.setAddress(address);
        donor.setLastDonationDate(lastDonation);
        donor.setTotalDonations(totalDonations);
        donor.setIsActive(true);
        return donor;
    }

    private BloodUnit unit(String id, String bloodGroup, int quantity, LocalDate expiryDate, String status) {
        BloodUnit unit = new BloodUnit();
        unit.setUnitId(id);
        unit.setBloodGroup(bloodGroup);
        unit.setQuantity(quantity);
        unit.setExpiryDate(expiryDate);
        unit.setStatus(status);
        return unit;
    }

    private BloodRequest request(String id, String hospitalId, String bloodGroup, int quantity, LocalDate requestDate, String status, String priority, LocalDate fulfilledDate) {
        BloodRequest request = new BloodRequest();
        request.setRequestId(id);
        request.setHospitalId(hospitalId);
        request.setBloodGroup(bloodGroup);
        request.setQuantity(quantity);
        request.setRequestDate(requestDate);
        request.setStatus(status);
        request.setPriority(priority);
        request.setFulfilledDate(fulfilledDate);
        return request;
    }

    private Donation donation(String id, String donorId, String donorName, String donorEmail, String bloodGroup, String hospitalId, String requestId, int quantity, LocalDate donationDate) {
        Donation donation = new Donation();
        donation.setDonationId(id);
        donation.setDonorId(donorId);
        donation.setDonorName(donorName);
        donation.setDonorEmail(donorEmail);
        donation.setBloodGroup(bloodGroup);
        donation.setHospitalId(hospitalId);
        donation.setRequestId(requestId);
        donation.setQuantity(quantity);
        donation.setDonationDate(donationDate);
        donation.setStatus("COMPLETED");
        donation.setConsentAt(donationDate != null ? donationDate.atStartOfDay() : null);
        donation.setCompletedAt(donationDate != null ? donationDate.atStartOfDay() : null);
        return donation;
    }
}
