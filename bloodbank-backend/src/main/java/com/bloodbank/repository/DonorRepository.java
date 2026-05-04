package com.bloodbank.repository;

import com.bloodbank.model.Donor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DonorRepository extends JpaRepository<Donor, Long> {
    List<Donor> findByBloodGroup(String bloodGroup);
    Optional<Donor> findByDonorId(String donorId);
    Optional<Donor> findByEmailIgnoreCase(String email);
    boolean existsByEmail(String email);
    boolean existsByContactNumber(String contactNumber);
    void deleteByDonorId(String donorId);
}
