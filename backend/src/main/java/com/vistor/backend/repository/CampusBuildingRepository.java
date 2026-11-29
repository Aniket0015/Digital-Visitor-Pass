package com.vistor.backend.repository;

import com.vistor.backend.model.CampusBuilding;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CampusBuildingRepository
        extends JpaRepository<CampusBuilding, Long> {

    List<CampusBuilding> findByIsActiveTrue();

}