
package com.vistor.backend.dto;

public class DashboardStats {

    private long totalVisitors;
    private long pendingVisitors;
    private long approvedVisitors;
    private long rejectedVisitors;
    private long checkedInVisitors;
    private long completedVisitors;
    private long totalCheckIns;
    private long totalCheckOuts;
    private double averageDurationMinutes;

    public DashboardStats(
            long totalVisitors,
            long pendingVisitors,
            long approvedVisitors,
            long rejectedVisitors,
            long checkedInVisitors,
            long completedVisitors,
            long totalCheckIns,
            long totalCheckOuts,
            double averageDurationMinutes) {

        this.totalVisitors = totalVisitors;
        this.pendingVisitors = pendingVisitors;
        this.approvedVisitors = approvedVisitors;
        this.rejectedVisitors = rejectedVisitors;
        this.checkedInVisitors = checkedInVisitors;
        this.completedVisitors = completedVisitors;
        this.totalCheckIns = totalCheckIns;
        this.totalCheckOuts = totalCheckOuts;
        this.averageDurationMinutes = averageDurationMinutes;
    }

    public long getTotalVisitors() {
        return totalVisitors;
    }

    public long getPendingVisitors() {
        return pendingVisitors;
    }

    public long getApprovedVisitors() {
        return approvedVisitors;
    }

    public long getRejectedVisitors() {
        return rejectedVisitors;
    }

    public long getCheckedInVisitors() {
        return checkedInVisitors;
    }

    public long getCompletedVisitors() {
        return completedVisitors;
    }

    public long getTotalCheckIns() {
        return totalCheckIns;
    }

    public long getTotalCheckOuts() {
        return totalCheckOuts;
    }

    public double getAverageDurationMinutes() {
        return averageDurationMinutes;
    }
}
