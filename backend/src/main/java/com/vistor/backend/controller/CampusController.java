package com.vistor.backend.controller;

import com.vistor.backend.model.CampusBuilding;
import com.vistor.backend.service.CampusService;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/campus")
@CrossOrigin(origins = "http://localhost:5173")
public class CampusController {
    private final CampusService campusService;
    public CampusController(CampusService campusService){
        this.campusService= campusService;
    }
    @GetMapping("/buildings")
    public List<CampusBuilding> getBuilding(){
        return campusService.getAllBuildings();
    }
}
