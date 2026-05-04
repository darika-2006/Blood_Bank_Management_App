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

import com.bloodbank.model.BloodRequest;
import com.bloodbank.repository.BloodRequestRepository;

@RestController
@RequestMapping("/api/requests")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000", "http://localhost:5174"})
public class BloodRequestController {
    private final BloodRequestRepository repository;

    public BloodRequestController(BloodRequestRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<BloodRequest> list() { return repository.findAll(); }

    @PostMapping
    public BloodRequest create(@RequestBody BloodRequest request) { return repository.save(request); }

    @PutMapping("/{requestId}")
    public BloodRequest update(@PathVariable String requestId, @RequestBody BloodRequest patch) {
        BloodRequest request = repository.findByRequestId(requestId).orElseThrow();
        request.setHospitalId(patch.getHospitalId());
        request.setBloodGroup(patch.getBloodGroup());
        request.setQuantity(patch.getQuantity());
        request.setRequestDate(patch.getRequestDate());
        request.setStatus(patch.getStatus());
        request.setPriority(patch.getPriority());
        request.setFulfilledDate(patch.getFulfilledDate());
        return repository.save(request);
    }

    @DeleteMapping("/{requestId}")
    @Transactional
    public void delete(@PathVariable String requestId) { repository.deleteByRequestId(requestId); }
}
