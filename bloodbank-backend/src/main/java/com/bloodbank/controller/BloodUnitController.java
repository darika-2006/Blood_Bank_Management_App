package com.bloodbank.controller;

import java.util.List;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bloodbank.model.BloodUnit;
import com.bloodbank.repository.BloodUnitRepository;

@RestController
@RequestMapping("/api/inventory")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000", "http://localhost:5174"})
public class BloodUnitController {
    private final BloodUnitRepository repository;

    public BloodUnitController(BloodUnitRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<BloodUnit> list() { return repository.findAll(); }

    @PostMapping
    public BloodUnit create(@RequestBody BloodUnit unit) { return repository.save(unit); }

    @PutMapping("/{unitId}")
    public BloodUnit update(@PathVariable String unitId, @RequestBody BloodUnit patch) {
        BloodUnit unit = repository.findByUnitId(unitId).orElseThrow();
        unit.setBloodGroup(patch.getBloodGroup());
        unit.setQuantity(patch.getQuantity());
        unit.setExpiryDate(patch.getExpiryDate());
        unit.setDonorId(patch.getDonorId());
        unit.setHospitalId(patch.getHospitalId());
        unit.setStatus(patch.getStatus());
        return repository.save(unit);
    }

    @DeleteMapping("/{unitId}")
    @Transactional
    public void delete(@PathVariable String unitId) { repository.deleteByUnitId(unitId); }
}
