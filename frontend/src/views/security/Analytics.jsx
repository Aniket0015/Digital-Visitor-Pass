
import React, { useMemo, useState } from "react";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend
} from "recharts";

import "./Analytics.css";

// Convert visit date into a JavaScript Date safely-------
function getVisitDate(value) {
    if (!value) return null;

    if (value instanceof Date) {
        return isNaN(value.getTime()) ? null : value;
    }

    const text = String(value);

    // Format: YYYY-MM-DD-------
    const isoMatch = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);

    if (isoMatch) {
        return new Date(
            Number(isoMatch[1]),
            Number(isoMatch[2]) - 1,
            Number(isoMatch[3])
        );
    }

    // Format: DD/MM/YYYY or DD-MM-YYYY--------
    const indianMatch = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);

    if (indianMatch) {
        return new Date(
            Number(indianMatch[3]),
            Number(indianMatch[2]) - 1,
            Number(indianMatch[1])
        );
    }

    const date = new Date(value);

    return isNaN(date.getTime()) ? null : date;
}

// Convert check-in/check-out timestamps into Date objects---------
function getTimestamp(value) {
    if (!value) return null;

    const date = new Date(value);

    return isNaN(date.getTime()) ? null : date;
}

// Get hour from visitTime, such as 10:30 AM or 14:30--------
function getVisitHour(value) {
    if (!value) return null;

    const match = String(value).match(
        /(\d{1,2}):(\d{2})\s*(AM|PM)?/i
    );

    if (!match) return null;

    let hour = Number(match[1]);
    const period = match[3]?.toUpperCase();

    if (period === "PM" && hour !== 12) {
        hour += 12;
    }

    if (period === "AM" && hour === 12) {
        hour = 0;
    }

    return hour >= 0 && hour <= 23 ? hour : null;
}

function getHourLabel(hour) {
    if (hour === 0) return "12 AM";
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return "12 PM";

    return `${hour - 12} PM`;
}

function Analytics({ visitors = [] }) {
    const today = new Date();

    const [period, setPeriod] = useState("Monthly");
    const [selectedYear, setSelectedYear] = useState(today.getFullYear());
    const [selectedMonth, setSelectedMonth] = useState(today.getMonth());

    const monthNames = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ];

    // Prepare visitor records with valid dates--------
    const validVisitors = useMemo(() => {
        return visitors
            .map(visitor => ({
                ...visitor,
                parsedDate: getVisitDate(visitor.visitDate)
            }))
            .filter(visitor => visitor.parsedDate);
    }, [visitors]);

    // Get years that actually exist in visitor records
    const availableYears = useMemo(() => {
        const years = validVisitors.map(
            visitor => visitor.parsedDate.getFullYear()
        );

        return [...new Set([...years, today.getFullYear()])]
            .sort((a, b) => a - b);
    }, [validVisitors]);

    // Filter records according to selected period-------
    const filteredVisitors = useMemo(() => {
        if (period === "Daily") {
            return validVisitors.filter(visitor =>
                visitor.parsedDate.getFullYear() === Number(selectedYear) &&
                visitor.parsedDate.getMonth() === Number(selectedMonth)
            );
        }

        if (period === "Monthly") {
            return validVisitors.filter(visitor =>
                visitor.parsedDate.getFullYear() === Number(selectedYear)
            );
        }

        return validVisitors;
    }, [validVisitors, period, selectedYear, selectedMonth]);

    // Main visitor traffic chart
    const trafficData = useMemo(() => {
        let buckets = [];

        if (period === "Daily") {
            const days = new Date(
                Number(selectedYear),
                Number(selectedMonth) + 1,
                0
            ).getDate();

            buckets = Array.from({ length: days }, (_, index) => ({
                label: String(index + 1),
                visitors: 0
            }));
        }

        if (period === "Monthly") {
            buckets = monthNames.map(month => ({
                label: month.slice(0, 3),
                visitors: 0
            }));
        }

        if (period === "Yearly") {
            buckets = availableYears.map(year => ({
                label: String(year),
                visitors: 0
            }));
        }

        filteredVisitors.forEach(visitor => {
            const date = visitor.parsedDate;

            if (period === "Daily") {
                buckets[date.getDate() - 1].visitors++;
            }

            if (period === "Monthly") {
                buckets[date.getMonth()].visitors++;
            }

            if (period === "Yearly") {
                const index = buckets.findIndex(
                    item => Number(item.label) === date.getFullYear()
                );

                if (index !== -1) {
                    buckets[index].visitors++;
                }
            }
        });

        return buckets;
    }, [filteredVisitors, period, selectedYear, selectedMonth, availableYears]);

    // Visitor status distribution
    const statusData = useMemo(() => {
        const statuses = [
            "Pending",
            "Approved",
            "Rejected",
            "Checked In",
            "Completed"
        ];

        return statuses.map(status => ({
            name: status,
            value: filteredVisitors.filter(
                visitor => visitor.status === status
            ).length
        }));
    }, [filteredVisitors]);

    const statusColors = [
        "#f59e0b",
        "#2563eb",
        "#ef4444",
        "#8b5cf6",
        "#16a34a"
    ];

    // Peak visiting hours
    const hourlyData = useMemo(() => {
        const hours = Array.from({ length: 24 }, (_, hour) => ({
            hour,
            label: getHourLabel(hour),
            visitors: 0
        }));

        filteredVisitors.forEach(visitor => {
            const hour =
                getVisitHour(visitor.visitTime) ??
                getTimestamp(visitor.checkInTime)?.getHours();

            if (hour !== null && hour !== undefined) {
                hours[hour].visitors++;
            }
        });

        return hours.filter(item => item.visitors > 0);
    }, [filteredVisitors]);

    const peakHour = useMemo(() => {
        if (hourlyData.length === 0) return "No data";

        const peak = hourlyData.reduce((highest, current) =>
            current.visitors > highest.visitors ? current : highest
        );

        return peak.label;
    }, [hourlyData]);

    // Daily / monthly / yearly entry and exit counts-------
    const entryExitData = useMemo(() => {
        const buckets = trafficData.map(item => ({
            label: item.label,
            entries: 0,
            exits: 0
        }));

        filteredVisitors.forEach(visitor => {
            const checkIn = getTimestamp(visitor.checkInTime);
            const checkOut = getTimestamp(visitor.checkOutTime);

            [checkIn, checkOut].forEach((date, index) => {
                if (!date) return;

                let bucketIndex = -1;

                if (period === "Daily") {
                    if (
                        date.getFullYear() === Number(selectedYear) &&
                        date.getMonth() === Number(selectedMonth)
                    ) {
                        bucketIndex = date.getDate() - 1;
                    }
                } else if (period === "Monthly") {
                    if (date.getFullYear() === Number(selectedYear)) {
                        bucketIndex = date.getMonth();
                    }
                } else {
                    bucketIndex = buckets.findIndex(
                        item => Number(item.label) === date.getFullYear()
                    );
                }

                if (bucketIndex >= 0 && buckets[bucketIndex]) {
                    if (index === 0) {
                        buckets[bucketIndex].entries++;
                    } else {
                        buckets[bucketIndex].exits++;
                    }
                }
            });
        });

        return buckets;
    }, [filteredVisitors, trafficData, period, selectedYear, selectedMonth]);

    // Most common visit purposes------
    const purposeData = useMemo(() => {
        const counts = {};

        filteredVisitors.forEach(visitor => {
            const purpose = visitor.purpose?.trim() || "Not specified";

            counts[purpose] = (counts[purpose] || 0) + 1;
        });

        return Object.entries(counts)
            .map(([purpose, count]) => ({
                purpose,
                visitors: count
            }))
            .sort((a, b) => b.visitors - a.visitors)
            .slice(0, 5);
    }, [filteredVisitors]);

    // Average visit duration using actual check-in and check-out ----important 
    const averageDuration = useMemo(() => {
        const completedVisits = filteredVisitors
            .map(visitor => {
                const checkIn = getTimestamp(visitor.checkInTime);
                const checkOut = getTimestamp(visitor.checkOutTime);

                if (!checkIn || !checkOut || checkOut < checkIn) {
                    return null;
                }

                return (checkOut - checkIn) / (1000 * 60 * 60);
            })
            .filter(duration => duration !== null);

        if (completedVisits.length === 0) return "No data";

        const average =
            completedVisits.reduce((sum, duration) => sum + duration, 0) /
            completedVisits.length;

        return `${average.toFixed(1)} hrs`;
    }, [filteredVisitors]);

    const totalVisitors = filteredVisitors.length;

    const pendingVisitors = filteredVisitors.filter(
        visitor => visitor.status === "Pending"
    ).length;

    const approvedVisitors = filteredVisitors.filter(
        visitor => visitor.status === "Approved"
    ).length;

    const insideVisitors = filteredVisitors.filter(
        visitor => visitor.status === "Checked In"
    ).length;

    const completedVisitors = filteredVisitors.filter(
        visitor => visitor.status === "Completed"
    ).length;

    return (
        <div className="analytics-container">

            <div className="analytics-heading">
                <div>
                    <h2>Visitor Analytics</h2>
                    <p>Reports based on your actual visitor records</p>
                </div>

                <div className="analytics-filters">
                    <select
                        value={period}
                        onChange={e => setPeriod(e.target.value)}
                    >
                        <option value="Daily">Daily</option>
                        <option value="Monthly">Monthly</option>
                        <option value="Yearly">Yearly</option>
                    </select>

                    {period !== "Yearly" && (
                        <select
                            value={selectedYear}
                            onChange={e => setSelectedYear(Number(e.target.value))}
                        >
                            {availableYears.map(year => (
                                <option key={year} value={year}>
                                    {year}
                                </option>
                            ))}
                        </select>
                    )}

                    {period === "Daily" && (
                        <select
                            value={selectedMonth}
                            onChange={e => setSelectedMonth(Number(e.target.value))}
                        >
                            {monthNames.map((month, index) => (
                                <option key={month} value={index}>
                                    {month}
                                </option>
                            ))}
                        </select>
                    )}
                </div>
            </div>

            <div className="analytics-cards">
                <div className="analytics-card">
                    <h4>Total Visitors</h4>
                    <h2>{totalVisitors}</h2>
                </div>

                <div className="analytics-card">
                    <h4>Pending Passes</h4>
                    <h2>{pendingVisitors}</h2>
                </div>

                <div className="analytics-card">
                    <h4>Approved Passes</h4>
                    <h2>{approvedVisitors}</h2>
                </div>

                <div className="analytics-card">
                    <h4>Currently Inside</h4>
                    <h2>{insideVisitors}</h2>
                </div>

                <div className="analytics-card">
                    <h4>Completed Visits</h4>
                    <h2>{completedVisitors}</h2>
                </div>

                <div className="analytics-card">
                    <h4>Average Visit Duration</h4>
                    <h2>{averageDuration}</h2>
                </div>
            </div>

            <div className="analytics-chart">
                <h3>
                    Visitor Traffic - {period}
                </h3>

                {totalVisitors === 0 ? (
                    <p className="no-analytics-data">
                        No visitor records found for this period.
                    </p>
                ) : (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={trafficData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="label" />
                            <YAxis allowDecimals={false} />
                            <Tooltip />
                            <Legend />
                            <Bar
                                dataKey="visitors"
                                fill="#2563eb"
                                name="Visitors"
                            />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>

            <div className="analytics-grid">

                <div className="analytics-chart">
                    <h3>Visitor Status Distribution</h3>

                    {totalVisitors === 0 ? (
                        <p className="no-analytics-data">No status data available.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie
                                    data={statusData.filter(item => item.value > 0)}
                                    dataKey="value"
                                    nameKey="name"
                                    outerRadius={90}
                                    label
                                >
                                    {statusData
                                        .filter(item => item.value > 0)
                                        .map(item => (
                                            <Cell
                                                key={item.name}
                                                fill={statusColors[
                                                    ["Pending", "Approved", "Rejected", "Checked In", "Completed"]
                                                        .indexOf(item.name)
                                                ]}
                                            />
                                        ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>

                <div className="analytics-chart">
                    <h3>Peak Visiting Hours</h3>

                    {hourlyData.length === 0 ? (
                        <p className="no-analytics-data">
                            No visiting-time data available.
                        </p>
                    ) : (
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={hourlyData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="label" />
                                <YAxis allowDecimals={false} />
                                <Tooltip />
                                <Bar
                                    dataKey="visitors"
                                    fill="#8b5cf6"
                                    name="Visitors"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    )}

                    <p className="analytics-note">
                        Peak visiting hour: <strong>{peakHour}</strong>
                    </p>
                </div>

                <div className="analytics-chart">
                    <h3>Daily Entry and Exit</h3>

                    <ResponsiveContainer width="100%" height={280}>
                        <LineChart data={entryExitData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="label" />
                            <YAxis allowDecimals={false} />
                            <Tooltip />
                            <Legend />
                            <Line
                                type="monotone"
                                dataKey="entries"
                                stroke="#2563eb"
                                name="Entries"
                            />
                            <Line
                                type="monotone"
                                dataKey="exits"
                                stroke="#16a34a"
                                name="Exits"
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="analytics-chart">
                    <h3>Top Visit Purposes</h3>

                    {purposeData.length === 0 ? (
                        <p className="no-analytics-data">No purpose data available.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={purposeData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" allowDecimals={false} />
                                <YAxis
                                    type="category"
                                    dataKey="purpose"
                                    width={110}
                                />
                                <Tooltip />
                                <Bar
                                    dataKey="visitors"
                                    fill="#0d9488"
                                    name="Visitors"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>

            </div>

            <p className="analytics-footer">
                Analytics are calculated from the visitor records currently
                available in the Security Dashboard.
            </p>

        </div>
    );
}

export default Analytics;
