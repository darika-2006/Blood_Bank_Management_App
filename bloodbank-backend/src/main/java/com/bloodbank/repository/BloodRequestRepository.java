package com.bloodbank.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bloodbank.model.BloodRequest;

@Repository
public interface BloodRequestRepository extends JpaRepository<BloodRequest, Long> {
    Optional<BloodRequest> findByRequestId(String requestId);
    List<BloodRequest> findByHospitalId(String hospitalId);
    void deleteByRequestId(String requestId);
}
