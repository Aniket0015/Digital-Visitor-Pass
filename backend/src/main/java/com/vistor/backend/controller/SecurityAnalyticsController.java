
package com.vistor.backend.controller;

import com.vistor.backend.dto.DashboardStats;
import com.vistor.backend.service.SecurityAnalyticsService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/security/analytics")
@CrossOrigin(origins = "http://localhost:5173")
public class SecurityAnalyticsController {

    private final SecurityAnalyticsService service;

    public SecurityAnalyticsController(
            SecurityAnalyticsService service) {
        this.service = service;
    }

    @GetMapping
    public DashboardStats getAnalytics() {
        return service.getDashboardStats();
    }
}
