
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import mockVisitors from "../../data/mockVisitors";
import Analytics from "./Analytics";
import "./Dashboard.css";

// Convert date into YYYY-MM-DD format------
function getDateKey(value) {
    if (!value) return "";

    const text = String(value);

    const isoMatch = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);

    if (isoMatch) {
        return `${isoMatch[1]}-${isoMatch[2].padStart(2, "0")}-${isoMatch[3].padStart(2, "0")}`;
    }

    const indianMatch = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);

    if (indianMatch) {
        return `${indianMatch[3]}-${indianMatch[2].padStart(2, "0")}-${indianMatch[1].padStart(2, "0")}`;
    }

    const date = new Date(value);

    if (isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function Dashboard() {
    const navigate = useNavigate();

    const [activePage, setActivePage] = useState("Dashboard");
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    // Load visitors from localStorage or mockVisitors.js-------
    const [visitors, setVisitors] = useState(() => {
        const savedVisitors = localStorage.getItem("securityVisitors");

        if (savedVisitors) {
            try {
                return JSON.parse(savedVisitors);
            } catch (error) {
                console.error("Could not read saved visitors:", error);
            }
        }

        return mockVisitors;
    });

    // Save visitor records whenever they change------
    useEffect(() => {
        localStorage.setItem("securityVisitors", JSON.stringify(visitors));
    }, [visitors]);

    const todayKey = getDateKey(new Date());

    // Dashboard statistics------
    const totalVisitors = visitors.length;

    const pendingVisitors = visitors.filter(
        visitor => visitor.status === "Pending"
    ).length;

    const approvedVisitors = visitors.filter(
        visitor => visitor.status === "Approved"
    ).length;

    const rejectedVisitors = visitors.filter(
        visitor => visitor.status === "Rejected"
    ).length;

    const insideVisitors = visitors.filter(
        visitor => visitor.status === "Checked In"
    ).length;

    const completedVisitors = visitors.filter(
        visitor => visitor.status === "Completed"
    ).length;

    const todaysVisitors = visitors.filter(
        visitor => getDateKey(visitor.visitDate) === todayKey
    ).length;

    // Search and status filter-----
    const filteredVisitors = useMemo(() => {
        return visitors.filter(visitor => {
            const fullName =
                `${visitor.firstName || ""} ${visitor.lastName || ""}`.toLowerCase();

            const search = searchTerm.toLowerCase();

            const matchesSearch =
                fullName.includes(search) ||
                (visitor.email || "").toLowerCase().includes(search) ||
                String(visitor.id || "").toLowerCase().includes(search) ||
                String(visitor.mobile || "").includes(search);

            const matchesStatus =
                statusFilter === "All" ||
                visitor.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [visitors, searchTerm, statusFilter]);

    // Approve visitor-----
    function approveVisitor(id) {
        setVisitors(previousVisitors =>
            previousVisitors.map(visitor =>
                visitor.id === id
                    ? { ...visitor, status: "Approved" }
                    : visitor
            )
        );
    }

    // Reject visitor----
    function rejectVisitor(id) {
        setVisitors(previousVisitors =>
            previousVisitors.map(visitor =>
                visitor.id === id
                    ? { ...visitor, status: "Rejected" }
                    : visitor
            )
        );
    }

    // Check in visitor-----
    function checkInVisitor(id) {
        setVisitors(previousVisitors =>
            previousVisitors.map(visitor =>
                visitor.id === id
                    ? {
                        ...visitor,
                        status: "Checked In",
                        checkInTime: new Date().toLocaleString()
                    }
                    : visitor
            )
        );
    }

    // Check out visitor-----
    function checkOutVisitor(id) {
        setVisitors(previousVisitors =>
            previousVisitors.map(visitor =>
                visitor.id === id
                    ? {
                        ...visitor,
                        status: "Completed",
                        checkOutTime: new Date().toLocaleString()
                    }
                    : visitor
            )
        );
    }

    // Status styling----
    function getStatusClass(status) {
        switch (status) {
            case "Pending":
                return "pending";
            case "Approved":
                return "approved";
            case "Rejected":
                return "rejected";
            case "Checked In":
                return "checked-in";
            case "Completed":
                return "completed";
            default:
                return "";
        }
    }

    // Reusable visitor table-----code
    function renderVisitorTable(records, showActions = true) {
        if (records.length === 0) {
            return (
                <div className="empty-message">
                    No visitor records found.
                </div>
            );
        }

        return (
            <div className="table-wrapper">
                <table className="visitor-table">
                    <thead>
                        <tr>
                            <th>Visitor ID</th>
                            <th>Visitor Name</th>
                            <th>Email</th>
                            <th>Mobile</th>
                            <th>Purpose</th>
                            <th>Visit Date</th>
                            <th>Status</th>
                            {showActions && <th>Action</th>}
                        </tr>
                    </thead>

                    <tbody>
                        {records.map(visitor => (
                            <tr key={visitor.id}>
                                <td>{visitor.id}</td>

                                <td>
                                    {visitor.firstName} {visitor.lastName}
                                </td>

                                <td>{visitor.email}</td>
                                <td>{visitor.mobile}</td>
                                <td>{visitor.purpose}</td>
                                <td>{visitor.visitDate}</td>

                                <td>
                                    <span className={`status-badge ${getStatusClass(visitor.status)}`}>
                                        {visitor.status}
                                    </span>
                                </td>

                                {showActions && (
                                    <td>
                                        <div className="action-buttons">

                                            {visitor.status === "Pending" && (
                                                <>
                                                    <button
                                                        className="approve-btn"
                                                        onClick={() => approveVisitor(visitor.id)}
                                                    >
                                                        Approve
                                                    </button>

                                                    <button
                                                        className="reject-btn"
                                                        onClick={() => rejectVisitor(visitor.id)}
                                                    >
                                                        Reject
                                                    </button>
                                                </>
                                            )}

                                            {visitor.status === "Approved" && (
                                                <button
                                                    className="checkin-btn"
                                                    onClick={() => checkInVisitor(visitor.id)}
                                                >
                                                    Check In
                                                </button>
                                            )}

                                            {visitor.status === "Checked In" && (
                                                <button
                                                    className="checkout-btn"
                                                    onClick={() => checkOutVisitor(visitor.id)}
                                                >
                                                    Check Out
                                                </button>
                                            )}

                                            {(visitor.status === "Rejected" ||
                                                visitor.status === "Completed") && (
                                                <span className="no-action">
                                                    No action
                                                </span>
                                            )}

                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    }

    // Main dashboard home page is here-----
    function renderDashboardHome() {
        const recentVisitors = [...visitors].reverse().slice(0, 5);

        return (
            <>
                <div className="page-heading">
                    <div>
                        <h1>Welcome to Chitkara Security Admin</h1>
                        <p>
                            Manage visitor passes, approvals, and campus
                            entry and exit records.
                        </p>
                    </div>
                </div>

                <div className="stats-grid">

                    <div className="stat-card blue-card">
                        <div className="stat-icon">👥</div>
                        <div>
                            <p>Total Visitors</p>
                            <h2>{totalVisitors}</h2>
                        </div>
                    </div>

                    <div className="stat-card orange-card">
                        <div className="stat-icon">⏳</div>
                        <div>
                            <p>Pending Passes</p>
                            <h2>{pendingVisitors}</h2>
                        </div>
                    </div>

                    <div className="stat-card green-card">
                        <div className="stat-icon">✓</div>
                        <div>
                            <p>Approved Passes</p>
                            <h2>{approvedVisitors}</h2>
                        </div>
                    </div>

                    <div className="stat-card purple-card">
                        <div className="stat-icon">🏫</div>
                        <div>
                            <p>Currently Inside</p>
                            <h2>{insideVisitors}</h2>
                        </div>
                    </div>

                    <div className="stat-card red-card">
                        <div className="stat-icon">✕</div>
                        <div>
                            <p>Rejected Passes</p>
                            <h2>{rejectedVisitors}</h2>
                        </div>
                    </div>

                    <div className="stat-card teal-card">
                        <div className="stat-icon">📅</div>
                        <div>
                            <p>Today's Visitors</p>
                            <h2>{todaysVisitors}</h2>
                        </div>
                    </div>

                </div>

                <div className="content-panel">
                    <div className="panel-heading">
                        <h2>Recent Visitors</h2>

                        <button
                            className="view-all-btn"
                            onClick={() => setActivePage("Visitor Management")}
                        >
                            View All
                        </button>
                    </div>

                    {renderVisitorTable(recentVisitors, false)}
                </div>

                <div className="content-panel">
                    <h2>Visit Summary</h2>

                    <div className="summary-grid">
                        <div>
                            <strong>{completedVisitors}</strong>
                            <span>Completed Visits</span>
                        </div>

                        <div>
                            <strong>{insideVisitors}</strong>
                            <span>Visitors Inside</span>
                        </div>

                        <div>
                            <strong>{pendingVisitors}</strong>
                            <span>Awaiting Approval</span>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    // Visitor management part----
    function renderVisitorManagement() {
        return (
            <>
                <div className="page-heading">
                    <div>
                        <h1>Visitor Management</h1>
                        <p>Search and manage all visitor records.</p>
                    </div>
                </div>

                <div className="content-panel">
                    <div className="table-controls">
                        <input
                            type="text"
                            placeholder="Search by name, email, mobile or visitor ID..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />

                        <select
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Checked In">Checked In</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>

                    {renderVisitorTable(filteredVisitors)}
                </div>
            </>
        );
    }

    // Pass approval
    function renderPassApproval() {
        const pendingRecords = visitors.filter(
            visitor => visitor.status === "Pending"
        );

        return (
            <>
                <div className="page-heading">
                    <div>
                        <h1>Pass Approval</h1>
                        <p>Review visitor applications and approve or reject passes.</p>
                    </div>
                </div>

                <div className="content-panel">
                    <div className="panel-heading">
                        <h2>Pending Applications</h2>
                        <span className="record-count">
                            {pendingRecords.length} Pending
                        </span>
                    </div>

                    {renderVisitorTable(pendingRecords)}
                </div>
            </>
        );
    }

    // Entry and exit
    function renderEntryExit() {
        const entryRecords = visitors.filter(
            visitor =>
                visitor.status === "Approved" ||
                visitor.status === "Checked In"
        );

        return (
            <>
                <div className="page-heading">
                    <div>
                        <h1>Entry / Exit Management</h1>
                        <p>Record visitor entry and exit at the security gate.</p>
                    </div>
                </div>

                <div className="content-panel">

                    {entryRecords.length === 0 ? (
                        <div className="empty-message">
                            No approved visitors are waiting for entry or currently inside.
                        </div>
                    ) : (
                        <div className="table-wrapper">
                            <table className="visitor-table">
                                <thead>
                                    <tr>
                                        <th>Visitor ID</th>
                                        <th>Name</th>
                                        <th>Purpose</th>
                                        <th>Status</th>
                                        <th>Check-in Time</th>
                                        <th>Check-out Time</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {entryRecords.map(visitor => (
                                        <tr key={visitor.id}>
                                            <td>{visitor.id}</td>

                                            <td>
                                                {visitor.firstName} {visitor.lastName}
                                            </td>

                                            <td>{visitor.purpose}</td>

                                            <td>
                                                <span className={`status-badge ${getStatusClass(visitor.status)}`}>
                                                    {visitor.status}
                                                </span>
                                            </td>

                                            <td>{visitor.checkInTime || "Not checked in"}</td>
                                            <td>{visitor.checkOutTime || "Not checked out"}</td>

                                            <td>
                                                {visitor.status === "Approved" && (
                                                    <button
                                                        className="checkin-btn"
                                                        onClick={() => checkInVisitor(visitor.id)}
                                                    >
                                                        Check In
                                                    </button>
                                                )}

                                                {visitor.status === "Checked In" && (
                                                    <button
                                                        className="checkout-btn"
                                                        onClick={() => checkOutVisitor(visitor.id)}
                                                    >
                                                        Check Out
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                </div>
            </>
        );
    }

    // Visitor history code is here---
    function renderVisitorHistory() {
        const historyRecords = visitors.filter(
            visitor =>
                visitor.status === "Completed" ||
                visitor.status === "Rejected"
        );

        return (
            <>
                <div className="page-heading">
                    <div>
                        <h1>Visitor History</h1>
                        <p>View completed and rejected visitor applications.</p>
                    </div>
                </div>

                <div className="content-panel">
                    {renderVisitorTable(historyRecords, false)}
                </div>
            </>
        );
    }

    // Logout functionality 
    function handleLogout() {
        localStorage.removeItem("role");
        localStorage.removeItem("securityEmail");
        navigate("/security/login");
    }

    const navigationItems = [
        { name: "Dashboard", icon: "▦" },
        { name: "Visitor Management", icon: "👥" },
        { name: "Pass Approval", icon: "✓" },
        { name: "Entry / Exit", icon: "↔" },
        { name: "Visitor History", icon: "◷" },
        { name: "Visitor Analytics", icon: "▥" }
    ];

    return (
        <div className="security-layout">

            {/* for the ----Sidebar */}
            <aside className="security-sidebar">

                <div className="sidebar-brand">
                    <div className="brand-icon">C</div>

                    <div>
                        <h2>Chitkara</h2>
                        <p>Security Panel</p>
                    </div>
                </div>

                <div className="sidebar-section-title">
                    MAIN MENU
                </div>

                <nav className="sidebar-navigation">
                    {navigationItems.map(item => (
                        <button
                            key={item.name}
                            className={
                                activePage === item.name
                                    ? "nav-item active"
                                    : "nav-item"
                            }
                            onClick={() => {
                                setActivePage(item.name);
                                setSearchTerm("");
                                setStatusFilter("All");
                            }}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            <span>{item.name}</span>
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">

                    <div className="security-user">
                        <div className="user-avatar">SA</div>

                        <div>
                            <strong>Security Admin</strong>
                            <span>Administrator</span>
                        </div>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        <span>↪</span>
                        Logout
                    </button>

                </div>

            </aside>

            {/* these lines for ---Main content */}
            <main className="security-main">

                <header className="top-header">

                    <div>
                        <span className="header-label">
                            SECURITY PORTAL
                        </span>

                        <h3>{activePage}</h3>
                    </div>

                    {/*this is the :-- top-right date and admin profile */}
                    <div className="header-right">

                        <div className="header-date">
                            {new Date().toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric"
                            })}
                        </div>

                        <div className="admin-profile">
                            <div className="admin-avatar">SA</div>

                            <div className="admin-details">
                                <strong>Security Admin</strong>
                                <span>Administrator</span>
                            </div>
                        </div>

                    </div>

                </header>

                <div className="page-content">

                    {activePage === "Dashboard" &&
                        renderDashboardHome()}

                    {activePage === "Visitor Management" &&
                        renderVisitorManagement()}

                    {activePage === "Pass Approval" &&
                        renderPassApproval()}

                    {activePage === "Entry / Exit" &&
                        renderEntryExit()}

                    {activePage === "Visitor History" &&
                        renderVisitorHistory()}

                    {activePage === "Visitor Analytics" && (
                        <Analytics visitors={visitors} />
                    )}

                </div>

            </main>

        </div>
    );
}

export default Dashboard;
