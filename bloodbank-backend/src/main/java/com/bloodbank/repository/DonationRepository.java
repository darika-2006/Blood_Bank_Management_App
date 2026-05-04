package com.bloodbank.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bloodbank.model.Donation;

@Repository
public interface DonationRepository extends JpaRepository<Donation, Long> {
    List<Donation> findByDonorEmailIgnoreCase(String donorEmail);

    Optional<Donation> findByDonationId(String donationId);

    List<Donation> findByHospitalIdAndStatus(String hospitalId, String status);

    Optional<Donation> findFirstByDonorEmailIgnoreCaseAndRequestIdAndStatus(String donorEmail, String requestId, String status);
}
