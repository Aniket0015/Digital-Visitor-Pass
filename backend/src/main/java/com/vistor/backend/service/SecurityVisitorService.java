
package com.vistor.backend.service;

import com.vistor.backend.model.Visitor;

import com.vistor.backend.repository.VisitorRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class SecurityVisitorService {

    private final VisitorRepository repository;

    public SecurityVisitorService(VisitorRepository repository) {
        this.repository = repository;
    }

    public List<Visitor> getAllVisitors() {
        return repository.findAll();
    }

    public Visitor getVisitorById(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Visitor not found"));
    }

    public Visitor approveVisitor(Long id) {

        Visitor visitor = getVisitorById(id);

        if (!"Pending".equalsIgnoreCase(visitor.getStatus())) {
            throw new RuntimeException("Visitor is not pending");
        }

        visitor.setStatus("Approved");

        return repository.save(visitor);
    }

    public Visitor rejectVisitor(Long id) {

        Visitor visitor = getVisitorById(id);

        if (!"Pending".equalsIgnoreCase(visitor.getStatus())) {
            throw new RuntimeException("Visitor is not pending");
        }

        visitor.setStatus("Rejected");

        return repository.save(visitor);
    }

    public Visitor checkIn(Long id) {

        Visitor visitor = getVisitorById(id);

        if (!"Approved".equalsIgnoreCase(visitor.getStatus())) {
            throw new RuntimeException(
                    "Only approved visitors can check in");
        }

        if (visitor.getCheckInTime() != null) {
            throw new RuntimeException("Already checked in");
        }

        visitor.setCheckInTime(LocalDateTime.now());
        visitor.setStatus("Checked In");

        return repository.save(visitor);
    }

    public Visitor checkOut(Long id) {

        Visitor visitor = getVisitorById(id);

        if (visitor.getCheckInTime() == null) {
            throw new RuntimeException("Visitor has not checked in");
        }

        if (visitor.getCheckOutTime() != null) {
            throw new RuntimeException("Already checked out");
        }

        visitor.setCheckOutTime(LocalDateTime.now());
        visitor.setStatus("Completed");

        return repository.save(visitor);
    }

    public List<Visitor> getEntryRecords() {

        return repository.findAll().stream()
                .filter(v -> v.getCheckInTime() != null)
                .toList();
    }

    public List<Visitor> getExitRecords() {

        return repository.findAll().stream()
                .filter(v -> v.getCheckOutTime() != null)
                .toList();
    }
}
