package com.vistor.backend.service;

import com.vistor.backend.dto.VisitorRegistrationRequest;
import com.vistor.backend.model.Visitor;
import com.vistor.backend.repository.VisitorRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

@Service
public class VisitorService {

    private final VisitorRepository visitorRepository;

    public VisitorService(VisitorRepository visitorRepository) {
        this.visitorRepository = visitorRepository;
    }

    // Register a new visitor
    public Visitor registerVisitor(VisitorRegistrationRequest request) {

        if (request.name() == null || request.name().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Visitor name is required"
            );
        }

        if (request.email() == null || request.email().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Email is required"
            );
        }

        if (request.phone() == null || request.phone().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Phone number is required"
            );
        }

        if (request.purpose() == null || request.purpose().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Purpose is required"
            );
        }

        if (request.visitDate() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Visit date is required"
            );
        }

        Visitor visitor = new Visitor();

        visitor.setName(request.name().trim());
        visitor.setEmail(request.email().trim());
        visitor.setPhone(request.phone().trim());
        visitor.setPurpose(request.purpose().trim());
        visitor.setPerson(request.person());
        visitor.setVisitDate(request.visitDate());

        visitor.setStatus("PENDING");
        visitor.setCheckInTime(null);
        visitor.setCheckOutTime(null);

        return visitorRepository.save(visitor);
    }

    // Get all visitors for the Security Dashboard
    public List<Visitor> getAllVisitors() {
        return visitorRepository.findAllByOrderByIdDesc();
    }

    // Approve a visitor
    @Transactional
    public Visitor approveVisitor(Long id) {

        Visitor visitor = findVisitor(id);

        if (!"PENDING".equalsIgnoreCase(visitor.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only pending visitors can be approved"
            );
        }

        visitor.setStatus("APPROVED");

        return visitorRepository.save(visitor);
    }

    // Reject a visitor
    @Transactional
    public Visitor rejectVisitor(Long id) {

        Visitor visitor = findVisitor(id);

        if (!"PENDING".equalsIgnoreCase(visitor.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only pending visitors can be rejected"
            );
        }

        visitor.setStatus("REJECTED");

        return visitorRepository.save(visitor);
    }

    // Check in a visitor
    @Transactional
    public Visitor checkInVisitor(Long id) {

        Visitor visitor = findVisitor(id);

        if (!"APPROVED".equalsIgnoreCase(visitor.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only approved visitors can check in"
            );
        }

        LocalDateTime currentTime = LocalDateTime.now(
                ZoneId.of("Asia/Kolkata")
        );

        visitor.setCheckInTime(currentTime);
        visitor.setStatus("CHECKED_IN");

        return visitorRepository.save(visitor);
    }

    // Check out a visitor
    @Transactional
    public Visitor checkOutVisitor(Long id) {

        Visitor visitor = findVisitor(id);

        if (!"CHECKED_IN".equalsIgnoreCase(visitor.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only checked-in visitors can check out"
            );
        }

        LocalDateTime currentTime = LocalDateTime.now(
                ZoneId.of("Asia/Kolkata")
        );

        visitor.setCheckOutTime(currentTime);
        visitor.setStatus("COMPLETED");

        return visitorRepository.save(visitor);
    }

    // Get visitors who have checked in and are currently inside
    public List<Visitor> getEntryRecords() {
        return visitorRepository.findByStatusOrderByIdDesc("CHECKED_IN");
    }

    // Get visitors who have checked out
    public List<Visitor> getExitRecords() {
        return visitorRepository.findByStatusOrderByIdDesc("COMPLETED");
    }

    // Find visitor by ID
    private Visitor findVisitor(Long id) {

        return visitorRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Visitor not found with ID: " + id
                ));
    }
}
