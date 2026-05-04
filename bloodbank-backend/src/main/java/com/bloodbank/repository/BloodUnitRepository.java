package com.bloodbank.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bloodbank.model.BloodUnit;

@Repository
public interface BloodUnitRepository extends JpaRepository<BloodUnit, Long> {
    Optional<BloodUnit> findByUnitId(String unitId);
    List<BloodUnit> findByBloodGroupAndStatus(String bloodGroup, String status);
    void deleteByUnitId(String unitId);
}
