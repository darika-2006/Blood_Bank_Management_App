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

import com.bloodbank.model.AdminProfile;
import com.bloodbank.repository.AdminProfileRepository;

@RestController
@RequestMapping("/api/admins")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000", "http://localhost:5174"})
public class AdminProfileController {
    private final AdminProfileRepository repository;

    public AdminProfileController(AdminProfileRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<AdminProfile> list() { return repository.findAll(); }

    @PostMapping
    public AdminProfile create(@RequestBody AdminProfile admin) { return repository.save(admin); }

    @PutMapping("/{adminId}")
    public AdminProfile update(@PathVariable String adminId, @RequestBody AdminProfile patch) {
        AdminProfile admin = repository.findByAdminId(adminId).orElseThrow();
        admin.setUsername(patch.getUsername());
        admin.setName(patch.getName());
        admin.setContactNumber(patch.getContactNumber());
        admin.setEmail(patch.getEmail());
        return repository.save(admin);
    }

    @DeleteMapping("/{adminId}")
    @Transactional
    public void delete(@PathVariable String adminId) { repository.deleteByAdminId(adminId); }
}
