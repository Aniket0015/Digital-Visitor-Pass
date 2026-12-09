
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import "./Dashboard.css";
import Analytics from "./Analytics";

import {
    getVisitors,
    approveVisitor,
    rejectVisitor,
    checkInVisitor,
    checkOutVisitor
} from "../../services/securityApi";

function Dashboard() {

    const navigate = useNavigate();

    const [visitors, setVisitors] = useState([]);
    const [activeSection, setActiveSection] = useState("overview");

    // Separate search for each section
    const [searchTerms, setSearchTerms] = useState({
        visitors: "",
        approval: "",
        entryExit: "",
        history: ""
    });

    // Separate status filter for each section
    const [statusFilters, setStatusFilters] = useState({
        visitors: "ALL",
        approval: "ALL",
        entryExit: "ALL",
        history: "ALL"
    });

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");

    // Load visitors from Spring Boot
    const loadVisitors = async () => {
        try {
            setError("");

            const data = await getVisitors();

            setVisitors(Array.isArray(data) ? data : []);

        } catch (err) {
            console.error("Unable to load visitors:", err);
            setError(err.message || "Unable to load visitor records.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadVisitors();

        const interval = setInterval(() => {
            loadVisitors();
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    // Normalize status
    const getStatus = (visitor) => {
        return (visitor.status || "")
            .toUpperCase()
            .replace(/[\s-]+/g, "_");
    };

    // Approve visitor
    const handleApprove = async (id) => {
        try {
            setActionLoading(true);
            setError("");

            await approveVisitor(id);

            alert("Visitor approved successfully!");

            await loadVisitors();

        } catch (err) {
            setError(err.message || "Unable to approve visitor.");
        } finally {
            setActionLoading(false);
        }
    };

    // Reject visitor
    const handleReject = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to reject this visitor?"
        );

        if (!confirmed) return;

        try {
            setActionLoading(true);
            setError("");

            await rejectVisitor(id);

            alert("Visitor rejected successfully!");

            await loadVisitors();

        } catch (err) {
            setError(err.message || "Unable to reject visitor.");
        } finally {
            setActionLoading(false);
        }
    };

    // Check in visitor
    const handleCheckIn = async (id) => {
        try {
            setActionLoading(true);
            setError("");

            await checkInVisitor(id);

            alert("Visitor checked in successfully!");

            await loadVisitors();

        } catch (err) {
            setError(err.message || "Unable to check in visitor.");
        } finally {
            setActionLoading(false);
        }
    };

    // Check out visitor
    const handleCheckOut = async (id) => {
        try {
            setActionLoading(true);
            setError("");

            await checkOutVisitor(id);

            alert("Visitor checked out successfully!");

            await loadVisitors();

        } catch (err) {
            setError(err.message || "Unable to check out visitor.");
        } finally {
            setActionLoading(false);
        }
    };

    // Logout and return to home page
    function handleLogout() {
        localStorage.removeItem("role");
        localStorage.removeItem("securityEmail");
        localStorage.removeItem("token");

        navigate("/");
    }

    // Update search for one section only
    const handleSearchChange = (section, value) => {
        setSearchTerms(previous => ({
            ...previous,
            [section]: value
        }));
    };

    // Update status filter for one section only
    const handleStatusChange = (section, value) => {
        setStatusFilters(previous => ({
            ...previous,
            [section]: value
        }));
    };

    // Get visitors filtered separately for each section
    const getFilteredVisitors = (section) => {

        const search = (searchTerms[section] || "").toLowerCase().trim();
        const selectedStatus = statusFilters[section];

        return visitors.filter((visitor) => {

            const matchesSearch =
                (visitor.name || "").toLowerCase().includes(search) ||
                String(visitor.id || "").toLowerCase().includes(search) ||
                (visitor.email || "").toLowerCase().includes(search) ||
                String(visitor.phone || visitor.mobile || "")
                    .toLowerCase()
                    .includes(search);

            const matchesStatus =
                selectedStatus === "ALL" ||
                getStatus(visitor) === selectedStatus;

            return matchesSearch && matchesStatus;
        });
    };

    // Statistics
    const totalVisitors = visitors.length;

    const pendingVisitors = visitors.filter(
        visitor => getStatus(visitor) === "PENDING"
    ).length;

    const approvedVisitors = visitors.filter(
        visitor => getStatus(visitor) === "APPROVED"
    ).length;

    const insideVisitors = visitors.filter(
        visitor => getStatus(visitor) === "CHECKED_IN"
    ).length;

    const rejectedVisitors = visitors.filter(
        visitor => getStatus(visitor) === "REJECTED"
    ).length;

    const completedVisitors = visitors.filter(
        visitor => getStatus(visitor) === "COMPLETED"
    ).length;

    // Today's visitors
    const today = new Date().toISOString().split("T")[0];

    const todayVisitors = visitors.filter(visitor => {
        const visitDate = visitor.visitDate || visitor.date || "";
        return String(visitDate).slice(0, 10) === today;
    }).length;

    // Date formatting
    const formatDate = (date) => {
        if (!date) return "-";

        const value = String(date).slice(0, 10);
        const parts = value.split("-");

        if (parts.length === 3) {
            return `${parts[2]}/${parts[1]}/${parts[0]}`;
        }

        return value;
    };

    // Time formatting
    const formatTime = (time) => {
        if (!time) return "-";

        if (typeof time === "string" && time.includes("T")) {
            return new Date(time).toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true
            });
        }

        return time;
    };

    // Status badge
    const getStatusBadge = (visitor) => {

        const status = getStatus(visitor);

        return (
            <span className={`status-badge ${status.toLowerCase().replace("_", "-")}`}>
                {status.replace("_", " ")}
            </span>
        );
    };

    // Visitor table
    const renderVisitorTable = (records) => {

        if (loading) {
            return <p className="empty-message">Loading visitors...</p>;
        }

        if (records.length === 0) {
            return <p className="empty-message">No visitor records found.</p>;
        }

        return (
            <div className="table-wrapper">

                <table className="visitor-table">

                    <thead>
                        <tr>
                            <th>Visitor ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Purpose</th>
                            <th>Visit Date</th>
                            <th>Status</th>
                            <th>Check-in</th>
                            <th>Check-out</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {records.map((visitor) => {

                            const status = getStatus(visitor);

                            return (
                                <tr key={visitor.id}>

                                    <td>{visitor.id}</td>

                                    <td>{visitor.name || "-"}</td>

                                    <td>{visitor.email || "-"}</td>

                                    <td>{visitor.phone || visitor.mobile || "-"}</td>

                                    <td>{visitor.purpose || "-"}</td>

                                    <td>
                                        {formatDate(visitor.visitDate || visitor.date)}
                                    </td>

                                    <td>{getStatusBadge(visitor)}</td>

                                    <td>
                                        {formatTime(
                                            visitor.checkInTime || visitor.check_in_time
                                        )}
                                    </td>

                                    <td>
                                        {formatTime(
                                            visitor.checkOutTime || visitor.check_out_time
                                        )}
                                    </td>

                                    <td>
                                        <div className="action-buttons">

                                            {status === "PENDING" && (
                                                <>
                                                    <button
                                                        className="approve-btn"
                                                        disabled={actionLoading}
                                                        onClick={() => handleApprove(visitor.id)}
                                                    >
                                                        Approve
                                                    </button>

                                                    <button
                                                        className="reject-btn"
                                                        disabled={actionLoading}
                                                        onClick={() => handleReject(visitor.id)}
                                                    >
                                                        Reject
                                                    </button>
                                                </>
                                            )}

                                            {status === "APPROVED" && (
                                                <button
                                                    className="checkin-btn"
                                                    disabled={actionLoading}
                                                    onClick={() => handleCheckIn(visitor.id)}
                                                >
                                                    Check In
                                                </button>
                                            )}

                                            {status === "CHECKED_IN" && (
                                                <button
                                                    className="checkout-btn"
                                                    disabled={actionLoading}
                                                    onClick={() => handleCheckOut(visitor.id)}
                                                >
                                                    Check Out
                                                </button>
                                            )}

                                            {["REJECTED", "COMPLETED"].includes(status) && (
                                                <span className="no-action">
                                                    No action
                                                </span>
                                            )}

                                        </div>
                                    </td>

                                </tr>
                            );
                        })}
                    </tbody>

                </table>

            </div>
        );
    };

    // Search and filter controls for a particular section
    const renderControls = (section, showStatusFilter = true) => (
        <div className="table-controls">

            <input
                type="text"
                placeholder="Search by name, ID, email or phone..."
                value={searchTerms[section]}
                onChange={(e) =>
                    handleSearchChange(section, e.target.value)
                }
            />

            {showStatusFilter && (
                <select
                    value={statusFilters[section]}
                    onChange={(e) =>
                        handleStatusChange(section, e.target.value)
                    }
                >
                    <option value="ALL">All Status</option>
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="CHECKED_IN">Checked In</option>
                    <option value="COMPLETED">Completed</option>
                </select>
            )}

            <button
                className="view-all-btn"
                onClick={loadVisitors}
            >
                Refresh
            </button>

        </div>
    );

    return (

        <div className="security-layout">

            {/* Sidebar */}
            <aside className="security-sidebar">

                <div className="sidebar-brand">
                    <div className="brand-icon">VP</div>
                    <h2>UniPass</h2>
                </div>

                <p className="sidebar-section-title">MAIN MENU</p>

                <nav className="sidebar-navigation">

                    <button
                        className={`nav-item ${activeSection === "overview" ? "active" : ""}`}
                        onClick={() => setActiveSection("overview")}
                    >
                        <span className="nav-icon">▦</span>
                        Dashboard
                    </button>

                    <button
                        className={`nav-item ${activeSection === "visitors" ? "active" : ""}`}
                        onClick={() => setActiveSection("visitors")}
                    >
                        <span className="nav-icon">♙</span>
                        Visitor Management
                    </button>

                    <button
                        className={`nav-item ${activeSection === "approval" ? "active" : ""}`}
                        onClick={() => setActiveSection("approval")}
                    >
                        <span className="nav-icon">✓</span>
                        Pass Approval
                    </button>

                    <button
                        className={`nav-item ${activeSection === "entryExit" ? "active" : ""}`}
                        onClick={() => setActiveSection("entryExit")}
                    >
                        <span className="nav-icon">⇄</span>
                        Entry/Exit Management
                    </button>

                    <button
                        className={`nav-item ${activeSection === "history" ? "active" : ""}`}
                        onClick={() => setActiveSection("history")}
                    >
                        <span className="nav-icon">◷</span>
                        Visitor History
                    </button>

                    <button
                        className={`nav-item ${activeSection === "analytics" ? "active" : ""}`}
                        onClick={() => setActiveSection("analytics")}
                    >
                        <span className="nav-icon">▥</span>
                        Analytics
                    </button>

                </nav>

                <div className="sidebar-bottom">

                    <div className="security-user">
                        <div className="user-avatar">SA</div>

                        <div>
                            <strong>Security Admin</strong>
                            <p>Administrator</p>
                        </div>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>

                </div>

            </aside>

            {/* Main content */}
            <main className="security-main">

                <header className="top-header">

                    <div>
                        <p className="header-label">SECURITY ADMIN PANEL</p>
                        <h3>Welcome to Chitkara Security Admin</h3>
                    </div>

                    <div className="header-right">

                        <span className="header-date">
                            {new Date().toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric"
                            })}
                        </span>

                        <div className="admin-profile">
                            <div className="admin-avatar">SA</div>

                            <div className="admin-details">
                                <strong>Security Admin</strong>
                                <span>Administrator</span>
                            </div>
                        </div>

                    </div>

                </header>

                <section className="page-content">

                    {error && (
                        <div className="login-error">
                            {error}
                        </div>
                    )}

                    {/* Dashboard overview */}
                    {activeSection === "overview" && (
                        <>
                            <div className="page-heading">
                                <h1>Dashboard Overview</h1>
                                <p>Monitor campus visitor activities and security operations.</p>
                            </div>

                            <div className="stats-grid">

                                <div className="stat-card blue-card">
                                    <div className="stat-icon">♙</div>
                                    <p>Total Visitors</p>
                                    <h2>{totalVisitors}</h2>
                                </div>

                                <div className="stat-card orange-card">
                                    <div className="stat-icon">◷</div>
                                    <p>Pending Requests</p>
                                    <h2>{pendingVisitors}</h2>
                                </div>

                                <div className="stat-card green-card">
                                    <div className="stat-icon">✓</div>
                                    <p>Approved Visitors</p>
                                    <h2>{approvedVisitors}</h2>
                                </div>

                                <div className="stat-card purple-card">
                                    <div className="stat-icon">⇄</div>
                                    <p>Currently Inside</p>
                                    <h2>{insideVisitors}</h2>
                                </div>

                                <div className="stat-card red-card">
                                    <div className="stat-icon">×</div>
                                    <p>Rejected Visitors</p>
                                    <h2>{rejectedVisitors}</h2>
                                </div>

                                <div className="stat-card teal-card">
                                    <div className="stat-icon">▣</div>
                                    <p>Today's Visitors</p>
                                    <h2>{todayVisitors}</h2>
                                </div>

                            </div>

                            <div className="content-panel">

                                <div className="panel-heading">
                                    <h2>Recent Visitors</h2>

                                    <button
                                        className="view-all-btn"
                                        onClick={() => setActiveSection("visitors")}
                                    >
                                        View All
                                    </button>
                                </div>

                                {renderVisitorTable(visitors.slice(0, 10))}

                            </div>
                        </>
                    )}

                    {/* Visitor Management */}
                    {activeSection === "visitors" && (
                        <>
                            <div className="page-heading">
                                <h1>Visitor Management</h1>
                                <p>View and manage all registered visitors.</p>
                            </div>

                            <div className="content-panel">

                                <div className="panel-heading">
                                    <h2>
                                        All Visitors ({getFilteredVisitors("visitors").length})
                                    </h2>
                                </div>

                                {renderControls("visitors")}

                                {renderVisitorTable(
                                    getFilteredVisitors("visitors")
                                )}

                            </div>
                        </>
                    )}

                    {/* Pass Approval */}
                    {activeSection === "approval" && (
                        <>
                            <div className="page-heading">
                                <h1>Pass Approval</h1>
                                <p>Review visitor requests and approve or reject them.</p>
                            </div>

                            <div className="content-panel">

                                <div className="panel-heading">
                                    <h2>Pending Requests ({pendingVisitors})</h2>
                                </div>

                                {renderControls("approval", false)}

                                {renderVisitorTable(
                                    getFilteredVisitors("approval").filter(
                                        visitor => getStatus(visitor) === "PENDING"
                                    )
                                )}

                            </div>
                        </>
                    )}

                    {/* Entry and Exit Management */}
                    {activeSection === "entryExit" && (
                        <>
                            <div className="page-heading">
                                <h1>Entry/Exit Management</h1>
                                <p>Manage visitor entry and exit records.</p>
                            </div>

                            <div className="summary-grid">

                                <div>
                                    <strong>{insideVisitors}</strong>
                                    <span>Currently Inside</span>
                                </div>

                                <div>
                                    <strong>{completedVisitors}</strong>
                                    <span>Completed Visits</span>
                                </div>

                                <div>
                                    <strong>{approvedVisitors}</strong>
                                    <span>Awaiting Check-in</span>
                                </div>

                                <div>
                                    <strong>{rejectedVisitors}</strong>
                                    <span>Rejected Visitors</span>
                                </div>

                            </div>

                            <div className="content-panel">

                                <div className="panel-heading">
                                    <h2>
                                        Entry and Exit Records (
                                        {getFilteredVisitors("entryExit").filter(visitor =>
                                            ["APPROVED", "CHECKED_IN", "COMPLETED", "REJECTED"]
                                                .includes(getStatus(visitor))
                                        ).length}
                                        )
                                    </h2>
                                </div>

                                {renderControls("entryExit")}

                                {renderVisitorTable(
                                    getFilteredVisitors("entryExit").filter(visitor =>
                                        ["APPROVED", "CHECKED_IN", "COMPLETED", "REJECTED"]
                                            .includes(getStatus(visitor))
                                    )
                                )}

                            </div>
                        </>
                    )}

                    {/* Visitor History */}
                    {activeSection === "history" && (
                        <>
                            <div className="page-heading">
                                <h1>Visitor History</h1>
                                <p>View previous visitor records and completed visits.</p>
                            </div>

                            <div className="content-panel">

                                <div className="panel-heading">
                                    <h2>
                                        Visitor Records ({getFilteredVisitors("history").length})
                                    </h2>
                                </div>

                                {renderControls("history")}

                                {renderVisitorTable(
                                    getFilteredVisitors("history")
                                )}

                            </div>
                        </>
                    )}

                    {/* Analytics */}
                    {activeSection === "analytics" && (
                        <>
                            <div className="page-heading">
                                <h1>Visitor Analytics</h1>
                                <p>Analyze visitor activity and campus security records.</p>
                            </div>

                            <Analytics visitors={visitors} />
                        </>
                    )}

                </section>

            </main>

        </div>
    );
}

export default Dashboard;
