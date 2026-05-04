package com.bloodbank.controller;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbank.dto.PledgeRequest;
import com.bloodbank.model.BloodRequest;
import com.bloodbank.model.Donation;
import com.bloodbank.model.Donor;
import com.bloodbank.model.User;
import com.bloodbank.model.UserRole;
import com.bloodbank.repository.BloodRequestRepository;
import com.bloodbank.repository.DonationRepository;
import com.bloodbank.repository.DonorRepository;
import com.bloodbank.repository.UserRepository;
import com.bloodbank.security.JwtTokenProvider;
import com.bloodbank.util.BloodCompatibility;

@RestController
@RequestMapping("/api/donations")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000", "http://localhost:5174"})
public class DonationController {

    private static final String STATUS_PENDING = "PENDING_APPROVAL";
    private static final String STATUS_COMPLETED = "COMPLETED";
    private static final String STATUS_REJECTED = "REJECTED";

    private final DonationRepository donationRepository;
    private final DonorRepository donorRepository;
    private final BloodRequestRepository bloodRequestRepository;
    private final UserRepository userRepository;
    private final JwtTokenProvider jwtTokenProvider;

    public DonationController(
            DonationRepository donationRepository,
            DonorRepository donorRepository,
            BloodRequestRepository bloodRequestRepository,
            UserRepository userRepository,
            JwtTokenProvider jwtTokenProvider) {
        this.donationRepository = donationRepository;
        this.donorRepository = donorRepository;
        this.bloodRequestRepository = bloodRequestRepository;
        this.userRepository = userRepository;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    @GetMapping
    public List<Donation> list() {
        return donationRepository.findAll();
    }

    /**
     * Donor submits consent to donate for an open request (does not count until hospital confirms).
     */
    @PostMapping("/pledge")
    @Transactional
    public ResponseEntity<Donation> pledge(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody PledgeRequest body) {
        String token = requireBearerToken(authHeader);
        String email = jwtTokenProvider.getEmailFromToken(token).trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .or(() -> userRepository.findByEmailIgnoreCase(email))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid session"));

        if (user.getRole() != UserRole.DONOR) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only donor accounts can pledge");
        }

        if (body.getRequestId() == null || body.getRequestId().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "requestId is required");
        }

        Donor donor = donorRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Donor profile not found"));

        BloodRequest request = bloodRequestRepository.findByRequestId(body.getRequestId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));

        if ("fulfilled".equalsIgnoreCase(request.getStatus()) || "denied".equalsIgnoreCase(request.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This request is closed");
        }

        if (!BloodCompatibility.donorCanSatisfyRequest(donor.getBloodGroup(), request.getBloodGroup())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Your blood group cannot fulfill this request (compatibility rules)");
        }

        LocalDate last = donor.getLastDonationDate();
        if (last != null) {
            long days = ChronoUnit.DAYS.between(last, LocalDate.now());
            if (days < 56) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "You are not eligible to donate yet (56-day interval)");
            }
        }

        Optional<Donation> existing = donationRepository.findFirstByDonorEmailIgnoreCaseAndRequestIdAndStatus(
                donor.getEmail(), request.getRequestId(), STATUS_PENDING);
        if (existing.isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You already have a pending pledge for this request");
        }

        LocalDate today = LocalDate.now();
        Donation pledge = new Donation();
        pledge.setDonationId("DN" + System.currentTimeMillis());
        pledge.setDonorId(donor.getDonorId());
        pledge.setDonorName(donor.getName());
        pledge.setDonorEmail(donor.getEmail());
        pledge.setBloodGroup(donor.getBloodGroup());
        pledge.setHospitalId(request.getHospitalId());
        pledge.setRequestId(request.getRequestId());
        pledge.setQuantity(request.getQuantity());
        pledge.setDonationDate(today);
        pledge.setStatus(STATUS_PENDING);
        pledge.setConsentAt(LocalDateTime.now());

        return ResponseEntity.ok(donationRepository.save(pledge));
    }

    /**
     * Hospital confirms the physical donation was completed.
     */
    @PostMapping("/{donationId}/complete")
    @Transactional
    public ResponseEntity<Donation> complete(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable String donationId) {
        String token = requireBearerToken(authHeader);
        String email = jwtTokenProvider.getEmailFromToken(token).trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .or(() -> userRepository.findByEmailIgnoreCase(email))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid session"));

        if (user.getRole() != UserRole.HOSPITAL_ADMIN && user.getRole() != UserRole.HOSPITAL_STAFF) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only hospital staff can confirm donations");
        }

        if (user.getHospitalId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Your account is not linked to a hospital");
        }

        String expectedHospital = formatHospitalCode(user.getHospitalId());

        Donation donation = donationRepository.findByDonationId(donationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Donation not found"));

        if (!STATUS_PENDING.equals(donation.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Donation is not awaiting approval");
        }

        if (!expectedHospital.equals(donation.getHospitalId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This pledge belongs to another hospital");
        }

        LocalDate today = LocalDate.now();
        donation.setStatus(STATUS_COMPLETED);
        donation.setCompletedAt(LocalDateTime.now());
        donation.setDonationDate(today);

        Donor donor = donorRepository.findByDonorId(donation.getDonorId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Donor record missing"));

        donor.setLastDonationDate(today);
        donor.setTotalDonations((donor.getTotalDonations() == null ? 0 : donor.getTotalDonations()) + 1);
        donorRepository.save(donor);

        if (donation.getRequestId() != null) {
            bloodRequestRepository.findByRequestId(donation.getRequestId()).ifPresent(req -> {
                if (!"fulfilled".equalsIgnoreCase(req.getStatus())) {
                    req.setStatus("fulfilled");
                    req.setFulfilledDate(today);
                    bloodRequestRepository.save(req);
                }
            });
        }

        return ResponseEntity.ok(donationRepository.save(donation));
    }

    @PostMapping("/{donationId}/reject")
    @Transactional
    public ResponseEntity<Donation> reject(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable String donationId) {
        String token = requireBearerToken(authHeader);
        String email = jwtTokenProvider.getEmailFromToken(token).trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .or(() -> userRepository.findByEmailIgnoreCase(email))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid session"));

        if (user.getRole() != UserRole.HOSPITAL_ADMIN && user.getRole() != UserRole.HOSPITAL_STAFF) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only hospital staff can reject pledges");
        }

        if (user.getHospitalId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Your account is not linked to a hospital");
        }

        String expectedHospital = formatHospitalCode(user.getHospitalId());

        Donation donation = donationRepository.findByDonationId(donationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Donation not found"));

        if (!STATUS_PENDING.equals(donation.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Donation is not awaiting approval");
        }

        if (!expectedHospital.equals(donation.getHospitalId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This pledge belongs to another hospital");
        }

        donation.setStatus(STATUS_REJECTED);
        donation.setCompletedAt(LocalDateTime.now());
        return ResponseEntity.ok(donationRepository.save(donation));
    }

    @GetMapping("/pending-for-hospital")
    public ResponseEntity<List<Donation>> pendingForHospital(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        String token = requireBearerToken(authHeader);
        String email = jwtTokenProvider.getEmailFromToken(token).trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .or(() -> userRepository.findByEmailIgnoreCase(email))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid session"));

        if (user.getRole() != UserRole.HOSPITAL_ADMIN && user.getRole() != UserRole.HOSPITAL_STAFF) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Hospital access only");
        }

        if (user.getHospitalId() == null) {
            return ResponseEntity.ok(List.of());
        }

        String hospitalCode = formatHospitalCode(user.getHospitalId());
        return ResponseEntity.ok(donationRepository.findByHospitalIdAndStatus(hospitalCode, STATUS_PENDING));
    }

    private static String formatHospitalCode(Long hospitalNumericId) {
        return "H" + String.format("%03d", hospitalNumericId);
    }

    private static String requireBearerToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing or invalid Authorization header");
        }
        String token = authHeader.substring(7).trim();
        if (token.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing or invalid Authorization header");
        }
        return token;
    }
}
