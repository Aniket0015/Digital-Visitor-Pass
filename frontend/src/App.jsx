import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import SecurityLogin from "./views/security/SecurityLogin";
import Dashboard from "./views/security/Dashboard";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/security/login" />} />
                <Route path="/security/login" element={<SecurityLogin />} />
                <Route path="/security/dashboard" element={<Dashboard />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;