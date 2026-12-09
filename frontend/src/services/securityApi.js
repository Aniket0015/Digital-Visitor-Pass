<<<<<<< HEAD

const API_URL = "http://localhost:8080/api/visitors";

export const registerVisitor = async (visitor) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(visitor)
  });

  if (!response.ok) {
    const errorMessage = await response.text();
    throw new Error(errorMessage || "Registration failed");
  }

  return await response.json();
};
=======
const API_BASE_URL = "http://localhost:8080/api";

async function apiRequest(endpoint, options = {}) {

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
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
>>>>>>> deepti
