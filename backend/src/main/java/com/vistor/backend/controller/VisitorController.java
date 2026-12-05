package com.vistor.backend.controller;

import com.vistor.backend.model.Visitor;
import com.vistor.backend.service.VisitorService;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/visitors")
@CrossOrigin(origins = "http://localhost:5173")
public class VisitorController {

    private final VisitorService visitorService;

    public VisitorController(VisitorService visitorService) {
        this.visitorService = visitorService;
    }
    @PostMapping("/register")
    public Visitor registerVisitor(@RequestBody Visitor visitor) {
        return visitorService.registerVisitor(visitor);
    }

    @GetMapping
    public List<Visitor> getAllVisitors() {
        return visitorService.getAllVisitors();
    }

    @GetMapping("/track")
    public Optional<Visitor> trackVisitor(@RequestParam String email) {
        return visitorService.trackVisitor(email);
    }
}

