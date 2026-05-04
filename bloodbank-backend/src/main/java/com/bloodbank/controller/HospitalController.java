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

import com.bloodbank.model.Hospital;
import com.bloodbank.repository.HospitalRepository;

@RestController
@RequestMapping("/api/hospitals")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000", "http://localhost:5174"})
public class HospitalController {
    private final HospitalRepository repository;

    public HospitalController(HospitalRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Hospital> list() { return repository.findAll(); }

    @PostMapping
    public Hospital create(@RequestBody Hospital hospital) { return repository.save(hospital); }

    @PutMapping("/{hospitalId}")
    public Hospital update(@PathVariable String hospitalId, @RequestBody Hospital patch) {
        Hospital hospital = repository.findByHospitalId(hospitalId).orElseThrow();
        hospital.setName(patch.getName());
        hospital.setContactNumber(patch.getContactNumber());
        hospital.setEmail(patch.getEmail());
        hospital.setAddress(patch.getAddress());
        return repository.save(hospital);
    }

    @DeleteMapping("/{hospitalId}")
    @Transactional
    public void delete(@PathVariable String hospitalId) { repository.deleteByHospitalId(hospitalId); }
}
