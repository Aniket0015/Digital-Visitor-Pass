import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import SecurityLogin from "../views/security/SecurityLogin";
import Dashboard from "../views/security/Dashboard";

function AppRoutes() {
    return (
        <Routes>
            <Route
                path="/"
                element={<Navigate to="/security/login" />}
            />

            <Route
                path="/security/login"
                element={<SecurityLogin />}
            />

            <Route
                path="/security/dashboard"
                element={
                    localStorage.getItem("role") === "SECURITY"
                        ? <Dashboard />
                        : <Navigate to="/security/login" />
                }
            />
        </Routes>
    );
}

export default AppRoutes;