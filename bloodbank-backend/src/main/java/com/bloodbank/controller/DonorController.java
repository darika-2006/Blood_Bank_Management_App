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

import com.bloodbank.model.Donor;
import com.bloodbank.repository.DonorRepository;

@RestController
@RequestMapping("/api/donors")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000", "http://localhost:5174"})
public class DonorController {
    private final DonorRepository repository;

    public DonorController(DonorRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Donor> list() { return repository.findAll(); }

    @PostMapping
    public Donor create(@RequestBody Donor donor) { return repository.save(donor); }

    @PutMapping("/{donorId}")
    public Donor update(@PathVariable String donorId, @RequestBody Donor patch) {
        Donor donor = repository.findByDonorId(donorId).orElseThrow();
        donor.setName(patch.getName());
        donor.setAge(patch.getAge());
        donor.setGender(patch.getGender());
        donor.setBloodGroup(patch.getBloodGroup());
        donor.setContactNumber(patch.getContactNumber());
        donor.setEmail(patch.getEmail());
        donor.setAddress(patch.getAddress());
        donor.setLastDonationDate(patch.getLastDonationDate());
        donor.setTotalDonations(patch.getTotalDonations());
        return repository.save(donor);
    }

    @DeleteMapping("/{donorId}")
    @Transactional
    public void delete(@PathVariable String donorId) { repository.deleteByDonorId(donorId); }
}
