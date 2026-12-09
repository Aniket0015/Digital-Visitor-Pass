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

    private static final ZoneId IST_ZONE = ZoneId.of("Asia/Kolkata");
    private final VisitorRepository visitorRepository;

    public VisitorService(VisitorRepository visitorRepository) {
        this.visitorRepository = visitorRepository;
    }

    // 1. Register visitor
    @Transactional
    public Visitor registerVisitor(VisitorRegistrationRequest request) {
        Visitor visitor = new Visitor();
        visitor.setName(request.name());
        visitor.setEmail(request.email());
        visitor.setPhone(request.phone());
        visitor.setPurpose(request.purpose());
        visitor.setPerson(request.person());
        visitor.setDate(request.visitDate() != null ? request.visitDate().toString() : null);
        visitor.setStatus("PENDING");

        return visitorRepository.save(visitor);
    }

    // 2. Get all visitors
    @Transactional(readOnly = true)
    public List<Visitor> getAllVisitors() {
        return visitorRepository.findAllByOrderByIdDesc();
    }

    // 3. Track visitor using email
    @Transactional(readOnly = true)
    public Visitor trackVisitor(String email) {
        return visitorRepository.findFirstByEmailOrderByIdDesc(email.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "No visitor request found for email: " + email
                ));
    }

    // 4. Approve visitor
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

    // 5. Reject visitor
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

    // 6. Check in visitor
    @Transactional
    public Visitor checkInVisitor(Long id) {
        Visitor visitor = findVisitor(id);

        if (!"APPROVED".equalsIgnoreCase(visitor.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only approved visitors can check in"
            );
        }

        visitor.setCheckInTime(LocalDateTime.now(IST_ZONE));
        visitor.setStatus("CHECKED_IN");
        return visitorRepository.save(visitor);
    }

    // 7. Check out visitor
    @Transactional
    public Visitor checkOutVisitor(Long id) {
        Visitor visitor = findVisitor(id);

        if (!"CHECKED_IN".equalsIgnoreCase(visitor.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only checked-in visitors can check out"
            );
        }

        visitor.setCheckOutTime(LocalDateTime.now(IST_ZONE));
        visitor.setStatus("COMPLETED");
        return visitorRepository.save(visitor);
    }

    // 8. Get entry records
    @Transactional(readOnly = true)
    public List<Visitor> getEntryRecords() {
        return visitorRepository.findByStatusOrderByIdDesc("CHECKED_IN");
    }

    // 9. Get exit records
    @Transactional(readOnly = true)
    public List<Visitor> getExitRecords() {
        return visitorRepository.findByStatusOrderByIdDesc("COMPLETED");
    }

    // Common method to find visitor by ID
    private Visitor findVisitor(Long id) {

        return visitorRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Visitor not found with ID: " + id
                ));

    }
}