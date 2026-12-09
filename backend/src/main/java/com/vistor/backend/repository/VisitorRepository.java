package com.vistor.backend.repository;

import com.vistor.backend.model.Visitor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VisitorRepository extends JpaRepository<Visitor, Long> {

    List<Visitor> findAllByOrderByIdDesc();

    List<Visitor> findByStatusOrderByIdDesc(String status);
}
