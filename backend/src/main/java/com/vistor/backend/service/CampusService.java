package com.vistor.backend.service;

import com.vistor.backend.model.CampusBuilding;
import com.vistor.backend.repository.CampusBuildingRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CampusService {
    private final CampusBuildingRepository repository;
    public CampusService(CampusBuildingRepository repository){
        this.repository=repository;
    }

    public List<CampusBuilding> getAllBuildings(){
        return repository.findByIsActiveTrue();
    }
}
