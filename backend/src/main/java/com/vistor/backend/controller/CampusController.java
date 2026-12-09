package com.vistor.backend.controller;

import com.vistor.backend.service.CampusService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/campus")
@CrossOrigin(origins = "http://localhost:5173")
public class CampusController {

    private final CampusService campusService;

    public CampusController(CampusService campusService) {
        this.campusService = campusService;
    }

    @GetMapping("/buildings")
    public ResponseEntity<?> getBuildings() {
        return ResponseEntity.ok(campusService.getBuildingsGeoJson());
    }

    @GetMapping("/roads")
    public ResponseEntity<?> getRoads() {
        return ResponseEntity.ok(campusService.getRoadsGeoJson());
    }

    @GetMapping("/route")
    public ResponseEntity<?> getShortestRoute(
            @RequestParam double startLat,
            @RequestParam double startLng,
            @RequestParam double endLat,
            @RequestParam double endLng) {
        return ResponseEntity.ok(campusService.findShortestRoute(startLat, startLng, endLat, endLng));
    }
}