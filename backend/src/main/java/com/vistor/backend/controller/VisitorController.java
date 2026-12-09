
package com.vistor.backend.controller;

import com.vistor.backend.dto.VisitorRegistrationRequest;
import com.vistor.backend.model.Visitor;
import com.vistor.backend.service.VisitorService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/visitors")
@CrossOrigin(origins = "http://localhost:5173")
public class VisitorController {

    private final VisitorService visitorService;

    public VisitorController(VisitorService visitorService) {
        this.visitorService = visitorService;
    }

    // 1. Register visitor
    @PostMapping
    public ResponseEntity<Visitor> registerVisitor(
            @RequestBody VisitorRegistrationRequest request) {

        Visitor savedVisitor = visitorService.registerVisitor(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(savedVisitor);
    }

    // 2. Get all visitors
    @GetMapping
    public List<Visitor> getAllVisitors() {

        return visitorService.getAllVisitors();
    }

    // 3. Track visitor using email
    @GetMapping("/track")
    public Visitor trackVisitor(@RequestParam String email) {

        return visitorService.trackVisitor(email);
    }
}

