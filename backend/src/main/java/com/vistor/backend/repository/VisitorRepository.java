
package com.vistor.backend.repository;

import com.vistor.backend.model.Visitor;
<<<<<<< HEAD
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VisitorRepository extends JpaRepository<Visitor, Long> {

    List<Visitor> findAllByOrderByIdDesc();

    List<Visitor> findByStatusOrderByIdDesc(String status);
=======

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface VisitorRepository extends JpaRepository<Visitor, Long> {

    // Get all visitors, newest first
    List<Visitor> findAllByOrderByIdDesc();

    // Get visitors by status
    List<Visitor> findByStatusOrderByIdDesc(String status);

    // Find visitor using email
    Optional<Visitor> findByEmail(String email);
>>>>>>> deepti
}
