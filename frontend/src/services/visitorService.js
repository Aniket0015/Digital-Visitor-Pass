const API_BASE = "http://localhost:8080/api/visitors";

async function request(path = "", options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`);
  }
  return data;
}

// Matches your existing @PostMapping registerVisitor
export function applyForVisitorPass(formData) {
  return request("", {
    method: "POST",
    body: JSON.stringify(formData),
  });
}

// Matches your existing @GetMapping("/track") with @RequestParam String email
export function trackVisitorPass(email) {
  return request(`/track?email=${encodeURIComponent(email)}`);
}

// Matches your existing @GetMapping getAllVisitors
export function getAllVisitors() {
  return request("");
}