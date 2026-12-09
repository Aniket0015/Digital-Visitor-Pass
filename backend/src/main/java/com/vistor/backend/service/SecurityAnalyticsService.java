
package com.vistor.backend.service;

import com.vistor.backend.dto.DashboardStats;
import com.vistor.backend.model.Visitor;

import com.vistor.backend.repository.VisitorRepository;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.List;

@Service
public class SecurityAnalyticsService {

    private final  VisitorRepository repository;

    public SecurityAnalyticsService(VisitorRepository repository) {
        this.repository = repository;
    }

    public DashboardStats getDashboardStats() {

        List<Visitor> visitors = repository.findAll();

        long total = visitors.size();

        long pending = visitors.stream()
                .filter(v -> "Pending".equalsIgnoreCase(v.getStatus()))
                .count();

        long approved = visitors.stream()
                .filter(v -> "Approved".equalsIgnoreCase(v.getStatus()))
                .count();

        long rejected = visitors.stream()
                .filter(v -> "Rejected".equalsIgnoreCase(v.getStatus()))
                .count();

        long checkedIn = visitors.stream()
                .filter(v -> v.getCheckInTime() != null &&
                        v.getCheckOutTime() == null)
                .count();

        long completed = visitors.stream()
                .filter(v -> v.getCheckOutTime() != null)
                .count();

        long totalCheckIns = visitors.stream()
                .filter(v -> v.getCheckInTime() != null)
                .count();

        long totalCheckOuts = visitors.stream()
                .filter(v -> v.getCheckOutTime() != null)
                .count();

        double averageDuration = visitors.stream()
                .filter(v -> v.getCheckInTime() != null &&
                        v.getCheckOutTime() != null)
                .mapToLong(v -> Duration.between(
                        v.getCheckInTime(),
                        v.getCheckOutTime()
                ).toMinutes())
                .average()
                .orElse(0.0);

        return new DashboardStats(
                total,
                pending,
                approved,
                rejected,
                checkedIn,
                completed,
                totalCheckIns,
                totalCheckOuts,
                averageDuration
        );
    }
}
