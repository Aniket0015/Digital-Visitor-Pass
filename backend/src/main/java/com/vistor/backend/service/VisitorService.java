package com.vistor.backend.service;

import com.vistor.backend.model.Visitor;
import com.vistor.backend.repository.VisitorRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class VisitorService {

    private final VisitorRepository repository;

    public VisitorService(VisitorRepository repository) {
        this.repository = repository;
    }

    public Visitor registerVisitor(Visitor visitor) {
        visitor.setStatus("Pending");
        return repository.save(visitor);
    }
    public List<Visitor> getAllVisitors() {
        return repository.findAll();
    }

    public Optional<Visitor> trackVisitor(String email) {
        return repository.findByEmail(email);
    }
}
