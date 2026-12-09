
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


function parseDate(value) {
    if (!value) return null;

    const text = String(value).trim();

    // Support DD/MM/YYYY and DD-MM-YYYY
    const indianMatch = text.match(
        /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/
    );

    if (indianMatch) {
        const date = new Date(
            Number(indianMatch[3]),
            Number(indianMatch[2]) - 1,
            Number(indianMatch[1])
        );

        return Number.isNaN(date.getTime()) ? null : date;
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
}


function parseTimestamp(value, visitorDate) {
    if (!value) return null;

    const text = String(value).trim();

    // Support a time-only value such as 14:30:00
    const timeMatch = text.match(
        /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/
    );

    if (timeMatch && visitorDate) {
        const date = new Date(visitorDate);

        date.setHours(
            Number(timeMatch[1]),
            Number(timeMatch[2]),
            Number(timeMatch[3] || 0),
            0
        );

        return date;
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
}


function Analytics({ visitors = [] }) {

    const currentYear = new Date().getFullYear();

    const [period, setPeriod] = useState("monthly");
    const [selectedYear, setSelectedYear] = useState(currentYear);
    const [selectedMonth, setSelectedMonth] = useState(
        new Date().getMonth()
    );


    // Prepare records received from the backend
    const preparedVisitors = useMemo(() => {
        return visitors.map(visitor => ({
            ...visitor,
            analyticsDate: parseDate(
                visitor.visitDate || visitor.date || visitor.createdAt
            )
        }));
    }, [visitors]);


    // Get available years from visitor records
    const availableYears = useMemo(() => {
        const years = preparedVisitors
            .filter(visitor => visitor.analyticsDate)
            .map(visitor => visitor.analyticsDate.getFullYear());

        return [...new Set([...years, currentYear])]
            .sort((a, b) => b - a);
    }, [preparedVisitors, currentYear]);


    // Apply date filters
    const filteredVisitors = useMemo(() => {
        return preparedVisitors.filter(visitor => {
            const date = visitor.analyticsDate;

            if (!date) return false;

            if (period === "yearly") {
                return true;
            }

            if (date.getFullYear() !== Number(selectedYear)) {
                return false;
            }

            if (
                period === "daily" &&
                date.getMonth() !== Number(selectedMonth)
            ) {
                return false;
            }

            return true;
        });
    }, [
        preparedVisitors,
        period,
        selectedYear,
        selectedMonth
    ]);


    // Statistics
    const totalVisitors = filteredVisitors.length;

    const pending = filteredVisitors.filter(
        visitor => visitor.status === "Pending"
    ).length;

    const approved = filteredVisitors.filter(
        visitor => visitor.status === "Approved"
    ).length;

    const inside = filteredVisitors.filter(
        visitor => visitor.status === "Checked In"
    ).length;

    const completed = filteredVisitors.filter(
        visitor => visitor.status === "Completed"
    ).length;


    // Average visit duration
    const durations = filteredVisitors
        .map(visitor => {
            if (!visitor.checkInTime || !visitor.checkOutTime) {
                return null;
            }

            const checkIn = parseTimestamp(
                visitor.checkInTime,
                visitor.analyticsDate
            );

            const checkOut = parseTimestamp(
                visitor.checkOutTime,
                visitor.analyticsDate
            );

            if (!checkIn || !checkOut) return null;

            const minutes =
                (checkOut.getTime() - checkIn.getTime()) / 60000;

            return minutes >= 0 ? minutes : null;
        })
        .filter(value => value !== null);

    const averageDuration = durations.length
        ? Math.round(
            durations.reduce((total, value) => total + value, 0) /
            durations.length
        )
        : 0;


    // Visitor traffic chart
    const trafficData = useMemo(() => {

        let labels = [];

        if (period === "daily") {
            const days = new Date(
                Number(selectedYear),
                Number(selectedMonth) + 1,
                0
            ).getDate();

            labels = Array.from(
                { length: days },
                (_, index) => String(index + 1)
            );

        } else if (period === "monthly") {
            labels = [
                "Jan", "Feb", "Mar", "Apr",
                "May", "Jun", "Jul", "Aug",
                "Sep", "Oct", "Nov", "Dec"
            ];

        } else {
            const years = [
                ...new Set(
                    preparedVisitors
                        .filter(visitor => visitor.analyticsDate)
                        .map(visitor =>
                            visitor.analyticsDate.getFullYear()
                        )
                )
            ].sort((a, b) => a - b);

            labels = years.map(String);
        }

        return labels.map((label, index) => {

            const count = filteredVisitors.filter(visitor => {
                const date = visitor.analyticsDate;

                if (period === "daily") {
                    return date.getDate() === Number(label);
                }

                if (period === "monthly") {
                    return date.getMonth() === index;
                }

                return date.getFullYear() === Number(label);
            }).length;

            return {
                label,
                visitors: count
            };
        });

    }, [
        filteredVisitors,
        preparedVisitors,
        period,
        selectedYear,
        selectedMonth
    ]);


    // Visitor status distribution
    const statusData = [
        { name: "Pending", value: pending },
        { name: "Approved", value: approved },
        { name: "Checked In", value: inside },
        { name: "Completed", value: completed },
        {
            name: "Rejected",
            value: filteredVisitors.filter(
                visitor => visitor.status === "Rejected"
            ).length
        }
    ].filter(item => item.value > 0);


    const statusColors = [
        "#f59e0b",
        "#3b82f6",
        "#8b5cf6",
        "#10b981",
        "#ef4444"
    ];


    // Peak visiting hours
    const peakHoursData = useMemo(() => {
        const hours = Array.from(
            { length: 24 },
            (_, index) => ({
                hour: `${String(index).padStart(2, "0")}:00`,
                visitors: 0
            })
        );

        filteredVisitors.forEach(visitor => {
            if (!visitor.checkInTime) return;

            const time = parseTimestamp(
                visitor.checkInTime,
                visitor.analyticsDate
            );

            if (!time) return;

            hours[time.getHours()].visitors++;
        });

        return hours.filter(item => item.visitors > 0);
    }, [filteredVisitors]);


    // Entry and exit records
    const entryExitData = trafficData.map((item, index) => {
        const records = filteredVisitors.filter(visitor => {
            const date = visitor.analyticsDate;

            if (period === "daily") {
                return date.getDate() === Number(item.label);
            }

            if (period === "monthly") {
                return date.getMonth() === index;
            }

            return date.getFullYear() === Number(item.label);
        });

        return {
            label: item.label,

            entries: records.filter(
                visitor => visitor.checkInTime
            ).length,

            exits: records.filter(
                visitor => visitor.checkOutTime
            ).length
        };
    });


    // Top visitor purposes
    const purposeData = useMemo(() => {
        const purposes = {};

        filteredVisitors.forEach(visitor => {
            const purpose = visitor.purpose || "Not specified";

            purposes[purpose] = (purposes[purpose] || 0) + 1;
        });

        return Object.entries(purposes)
            .map(([purpose, count]) => ({
                purpose,
                visitors: count
            }))
            .sort((a, b) => b.visitors - a.visitors)
            .slice(0, 5);
    }, [filteredVisitors]);


    const monthNames = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ];


    return (
        <div className="analytics-container">

            {/* HEADING */}
            <div className="analytics-heading">
                <div>
                    <h2>Visitor Analytics</h2>
                    <p>Insights based on registered visitor records</p>
                </div>
            </div>


            {/* FILTERS */}
            <div className="analytics-filters">

                <label>View By</label>

                <select
                    value={period}
                    onChange={e => setPeriod(e.target.value)}
                >
                    <option value="daily">Daily</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                </select>

                {period !== "yearly" && (
                    <>
                        <label>Year</label>

                        <select
                            value={selectedYear}
                            onChange={e =>
                                setSelectedYear(Number(e.target.value))
                            }
                        >
                            {availableYears.map(year => (
                                <option key={year} value={year}>
                                    {year}
                                </option>
                            ))}
                        </select>
                    </>
                )}

                {period === "daily" && (
                    <>
                        <label>Month</label>

                        <select
                            value={selectedMonth}
                            onChange={e =>
                                setSelectedMonth(Number(e.target.value))
                            }
                        >
                            {monthNames.map((month, index) => (
                                <option key={month} value={index}>
                                    {month}
                                </option>
                            ))}
                        </select>
                    </>
                )}

            </div>


            {/* STATISTIC CARDS */}
            <div className="analytics-cards">

                <div className="analytics-card">
                    <h4>Total Visitors</h4>
                    <h2>{totalVisitors}</h2>
                </div>

                <div className="analytics-card">
                    <h4>Pending</h4>
                    <h2>{pending}</h2>
                </div>

                <div className="analytics-card">
                    <h4>Approved</h4>
                    <h2>{approved}</h2>
                </div>

                <div className="analytics-card">
                    <h4>Currently Inside</h4>
                    <h2>{inside}</h2>
                </div>

                <div className="analytics-card">
                    <h4>Completed</h4>
                    <h2>{completed}</h2>
                </div>

                <div className="analytics-card">
                    <h4>Average Duration</h4>
                    <h2>{averageDuration} min</h2>
                </div>

            </div>


            {/* VISITOR TRAFFIC */}
            <div className="analytics-chart">
                <h3>Visitor Traffic</h3>

                {trafficData.some(item => item.visitors > 0) ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={trafficData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="label" />
                            <YAxis allowDecimals={false} />
                            <Tooltip />
                            <Legend />

                            <Bar
                                dataKey="visitors"
                                name="Visitors"
                                fill="#3b82f6"
                                radius={[5, 5, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <p className="no-analytics-data">
                        No visitor traffic data available.
                    </p>
                )}
            </div>


            <div className="analytics-grid">

                {/* STATUS DISTRIBUTION */}
                <div className="analytics-chart">
                    <h3>Visitor Status Distribution</h3>

                    {statusData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={90}
                                    label
                                >
                                    {statusData.map((item, index) => (
                                        <Cell
                                            key={item.name}
                                            fill={
                                                statusColors[
                                                    index % statusColors.length
                                                ]
                                            }
                                        />
                                    ))}
                                </Pie>

                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="no-analytics-data">
                            No status data available.
                        </p>
                    )}
                </div>


                {/* PEAK HOURS */}
                <div className="analytics-chart">
                    <h3>Peak Visiting Hours</h3>

                    {peakHoursData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={peakHoursData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="hour" />
                                <YAxis allowDecimals={false} />
                                <Tooltip />

                                <Bar
                                    dataKey="visitors"
                                    name="Visitors"
                                    fill="#8b5cf6"
                                    radius={[5, 5, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="no-analytics-data">
                            Check-in time data is not available.
                        </p>
                    )}
                </div>


                {/* ENTRY AND EXIT */}
                <div className="analytics-chart">
                    <h3>Entry and Exit Records</h3>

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
                                name="Entries"
                                stroke="#3b82f6"
                                strokeWidth={2}
                            />

                            <Line
                                type="monotone"
                                dataKey="exits"
                                name="Exits"
                                stroke="#10b981"
                                strokeWidth={2}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>


                {/* TOP PURPOSES */}
                <div className="analytics-chart">
                    <h3>Top Visitor Purposes</h3>

                    {purposeData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart
                                data={purposeData}
                                layout="vertical"
                            >
                                <CartesianGrid strokeDasharray="3 3" />

                                <XAxis
                                    type="number"
                                    allowDecimals={false}
                                />

                                <YAxis
                                    type="category"
                                    dataKey="purpose"
                                    width={110}
                                />

                                <Tooltip />

                                <Bar
                                    dataKey="visitors"
                                    name="Visitors"
                                    fill="#0d9488"
                                    radius={[0, 5, 5, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="no-analytics-data">
                            No visitor purpose data available.
                        </p>
                    )}
                </div>

            </div>


            <p className="analytics-note">
                Analytics are calculated using visitor records received
                from the backend. Average duration uses completed visits
                with both check-in and check-out timestamps.
            </p>

            <div className="analytics-footer">
                Total records analysed: {filteredVisitors.length}
            </div>

        </div>
    );
}

export default Analytics;
