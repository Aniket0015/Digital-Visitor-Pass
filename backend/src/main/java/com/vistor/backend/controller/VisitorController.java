package com.vistor.backend.controller;

import com.vistor.backend.dto.VisitorRegistrationRequest;
import com.vistor.backend.model.Visitor;
import com.vistor.backend.service.VisitorService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/visitors")
@CrossOrigin(origins = "http://localhost:5173")
public class VisitorController {

    private final VisitorService visitorService;

    public VisitorController(VisitorService visitorService) {
        this.visitorService = visitorService;
    }

    @PostMapping
    public ResponseEntity<Visitor> registerVisitor(
            @RequestBody VisitorRegistrationRequest request
    ) {

        Visitor savedVisitor = visitorService.registerVisitor(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(savedVisitor);
    }
}