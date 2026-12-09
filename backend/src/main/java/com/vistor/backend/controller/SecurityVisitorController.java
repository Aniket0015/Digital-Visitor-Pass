package com.vistor.backend.controller;

import com.vistor.backend.model.Visitor;
import com.vistor.backend.service.VisitorService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/security/visitors")
@CrossOrigin(origins = "http://localhost:5173")
public class SecurityVisitorController {

    private final VisitorService visitorService;

    public SecurityVisitorController(VisitorService visitorService) {
        this.visitorService = visitorService;
    }

    // Get all visitors----
    @GetMapping
    public List<Visitor> getAllVisitors() {
        return visitorService.getAllVisitors();
    }

    // Approve visitor----
    @PatchMapping("/{id}/approve")
    public Visitor approveVisitor(@PathVariable Long id) {
        return visitorService.approveVisitor(id);
    }

    // Reject visitor---
    @PatchMapping("/{id}/reject")
    public Visitor rejectVisitor(@PathVariable Long id) {
        return visitorService.rejectVisitor(id);
    }

    // Check in visitor----
    @PatchMapping("/{id}/check-in")
    public Visitor checkInVisitor(@PathVariable Long id) {
        return visitorService.checkInVisitor(id);
    }

    // Check out visitor---
    @PatchMapping("/{id}/check-out")
    public Visitor checkOutVisitor(@PathVariable Long id) {
        return visitorService.checkOutVisitor(id);
    }

    // Entry management records---
    @GetMapping("/entry")
    public List<Visitor> getEntryRecords() {
        return visitorService.getEntryRecords();
    }

    // Exit management records---
    @GetMapping("/exit")
    public List<Visitor> getExitRecords() {
        return visitorService.getExitRecords();
    }
}