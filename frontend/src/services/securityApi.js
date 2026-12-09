const API_BASE_URL = "http://localhost:8080/api";

async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        credentials: "include", // Sends and receives the JSESSIONID session cookie
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const responseText = await response.text();

    let data = null;

    if (responseText) {
        try {
            data = JSON.parse(responseText);
        } catch {
            data = responseText;
        }
    }

    if (!response.ok) {
        const message =
            data?.detail ||
            data?.message ||
            data ||
            `Request failed with status ${response.status}`;

        throw new Error(
            typeof message === "string"
                ? message
                : `Request failed with status ${response.status}`
        );
    }

    return data;
}

// Visitor registration
export function registerVisitor(visitorData) {
    return apiRequest("/visitors", {
        method: "POST",
        body: JSON.stringify(visitorData)
    });
}

// Security Admin login
export function securityLogin(email, password) {
    return apiRequest("/security/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
    });
}

// Check active security session (used by ProtectedSecurityRoute)
export async function getSecuritySession() {
    try {
        return await apiRequest("/security/me");
    } catch {
        return null;
    }
}

// End security session (used by Dashboard logout button)
export function securityLogout() {
    return apiRequest("/security/logout", {
        method: "POST"
    });
}

// Get all visitors
export function getVisitors() {
    return apiRequest("/security/visitors");
}

// Approve visitor
export function approveVisitor(id) {
    return apiRequest(`/security/visitors/${id}/approve`, {
        method: "PATCH"
    });
}

// Reject visitor
export function rejectVisitor(id) {
    return apiRequest(`/security/visitors/${id}/reject`, {
        method: "PATCH"
    });
}

// Check in visitor
export function checkInVisitor(id) {
    return apiRequest(`/security/visitors/${id}/check-in`, {
        method: "PATCH"
    });
}

// Check out visitor
export function checkOutVisitor(id) {
    return apiRequest(`/security/visitors/${id}/check-out`, {
        method: "PATCH"
    });
}

// Entry records
export function getEntryRecords() {
    return apiRequest("/security/visitors/entry");
}

// Exit records
export function getExitRecords() {
    return apiRequest("/security/visitors/exit");
}