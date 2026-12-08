import axios from "axios";

const AUTH_API_BASE = "http://localhost:8080/api/auth";

function extractErrorMessage(error, fallback) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  return error.message || fallback;
}

export async function signupUser(payload) {
  try {
    const res = await axios.post(`${AUTH_API_BASE}/signup`, payload);
    return res.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Unable to create account"));
  }
}

export async function loginUser(payload) {
  try {
    const res = await axios.post(`${AUTH_API_BASE}/login`, payload);
    return res.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Invalid email or password"));
  }
}

export async function fetchUsers() {
  try {
    const res = await axios.get(`${AUTH_API_BASE}/users`);
    return res.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Unable to fetch users"));
  }
}
